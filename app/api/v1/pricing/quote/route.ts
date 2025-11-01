import { NextRequest } from 'next/server';
import { PricingQuoteSchema } from '@/types/dto';
import { FlightRepository } from '@/repositories';
import { successResponse, errorResponse, validationError, notFoundError } from '@/lib/response';
import { logger } from '@/lib/logger';
import { rateLimiter } from '@/lib/rate-limit';

const CABIN_MULTIPLIERS = {
  ECONOMY: 1,
  PREMIUM_ECONOMY: 1.5,
  BUSINESS: 3,
  FIRST: 5,
};

export async function POST(req: NextRequest) {
  const clientIP = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
  const rateLimitKey = `pricing:${clientIP}`;

  const rateLimit = rateLimiter.check(rateLimitKey, 15, 60);

  if (!rateLimit.allowed) {
    return errorResponse(
      'RATE_LIMIT_EXCEEDED',
      'Too many pricing requests. Please try again later.',
      429,
      {
        'X-RateLimit-Limit': '15',
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': new Date(rateLimit.resetAt).toISOString(),
      }
    );
  }
  try {
    const body = await req.json();
    const validation = PricingQuoteSchema.safeParse(body);

    if (!validation.success) {
      return validationError(validation.error.errors);
    }

    const { flight_id, return_flight_id, cabin_class, pax, promo_code } = validation.data;

    const flightRepo = new FlightRepository();
    const outboundFlight = await flightRepo.findById(flight_id);

    if (!outboundFlight) {
      return notFoundError('Outbound flight');
    }

    if (outboundFlight.seats_available < pax) {
      return errorResponse('INSUFFICIENT_SEATS', 'Not enough seats available on outbound flight', 400);
    }

    const cabinMultiplier = CABIN_MULTIPLIERS[cabin_class];

    let outboundBasePrice = outboundFlight.base_fare * cabinMultiplier;
    let discount = 0;
    if (promo_code === 'DEMO10') {
      discount = 0.1;
    }

    const outboundPricePerPax = outboundBasePrice * (1 - discount);
    const outboundTotal = outboundPricePerPax * pax;

    let returnFlight = null;
    let returnTotal = 0;
    let returnPricePerPax = 0;

    if (return_flight_id) {
      returnFlight = await flightRepo.findById(return_flight_id);

      if (!returnFlight) {
        return notFoundError('Return flight');
      }

      if (returnFlight.seats_available < pax) {
        return errorResponse('INSUFFICIENT_SEATS', 'Not enough seats available on return flight', 400);
      }

      const returnBasePrice = returnFlight.base_fare * cabinMultiplier;
      returnPricePerPax = returnBasePrice * (1 - discount);
      returnTotal = returnPricePerPax * pax;
    }

    const subtotal = outboundTotal + returnTotal;
    const taxes = subtotal * 0.15;
    const finalPrice = subtotal + taxes;

    const quote = {
      trip_type: return_flight_id ? 'ROUND_TRIP' : 'ONE_WAY',
      outbound: {
        flight_id,
        price_per_pax: outboundPricePerPax,
        subtotal: outboundTotal,
      },
      ...(return_flight_id && {
        return: {
          flight_id: return_flight_id,
          price_per_pax: returnPricePerPax,
          subtotal: returnTotal,
        },
      }),
      cabin_class,
      pax,
      subtotal,
      taxes,
      total: finalPrice,
      discount_applied: discount > 0 ? discount * 100 : 0,
      currency: 'USD',
    };

    logger.info({ outboundFlightId: flight_id, returnFlightId: return_flight_id, quote }, 'Pricing quote generated');

    return successResponse(quote, {
      'X-RateLimit-Remaining': rateLimit.remaining.toString(),
    });
  } catch (error) {
    logger.error({ error }, 'Pricing quote error');
    return errorResponse('PRICING_ERROR', 'Failed to generate quote', 500);
  }
}
