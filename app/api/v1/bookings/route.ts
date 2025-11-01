import { NextRequest } from 'next/server';
import { CreateBookingSchema } from '@/types/dto';
import { BookingRepository, FlightRepository, AuditRepository } from '@/repositories';
import { successResponse, errorResponse, validationError, notFoundError } from '@/lib/response';
import { requireAuth } from '@/lib/middleware';
import { generatePNR } from '@/lib/pnr-generator';
import { logger } from '@/lib/logger';

const CABIN_MULTIPLIERS = {
  ECONOMY: 1,
  PREMIUM_ECONOMY: 1.5,
  BUSINESS: 3,
  FIRST: 5,
};

export const POST = requireAuth(async (req: NextRequest, user) => {
  try {
    const body = await req.json();
    const validation = CreateBookingSchema.safeParse(body);

    if (!validation.success) {
      return validationError(validation.error.errors);
    }

    const { flight_id, return_flight_id, cabin_class, passengers } = validation.data;
    const pax = passengers.length;

    const flightRepo = new FlightRepository();
    const outboundFlight = await flightRepo.findById(flight_id);

    if (!outboundFlight) {
      return notFoundError('Outbound flight');
    }

    if (outboundFlight.seats_available < pax) {
      return errorResponse('INSUFFICIENT_SEATS', 'Not enough seats available on outbound flight', 400);
    }

    if (outboundFlight.status !== 'ON_TIME' && outboundFlight.status !== 'DELAYED') {
      return errorResponse('FLIGHT_UNAVAILABLE', 'Outbound flight is not available for booking', 400);
    }

    const cabinMultiplier = CABIN_MULTIPLIERS[cabin_class];
    let outboundPrice = outboundFlight.base_fare * cabinMultiplier * pax;

    let returnFlight = null;
    let returnPrice = 0;

    if (return_flight_id) {
      returnFlight = await flightRepo.findById(return_flight_id);

      if (!returnFlight) {
        return notFoundError('Return flight');
      }

      if (returnFlight.seats_available < pax) {
        return errorResponse('INSUFFICIENT_SEATS', 'Not enough seats available on return flight', 400);
      }

      if (returnFlight.status !== 'ON_TIME' && returnFlight.status !== 'DELAYED') {
        return errorResponse('FLIGHT_UNAVAILABLE', 'Return flight is not available for booking', 400);
      }

      returnPrice = returnFlight.base_fare * cabinMultiplier * pax;
    }

    const totalPrice = outboundPrice + returnPrice;
    const taxes = totalPrice * 0.15;
    const finalPrice = totalPrice + taxes;

    const pnr = generatePNR();

    const bookingRepo = new BookingRepository();
    const booking = await bookingRepo.create({
      pnr,
      user_id: user.userId,
      passengers,
      flight_id,
      cabin_class,
      price: finalPrice,
      status: 'HOLD',
    });

    await flightRepo.updateSeatsAvailable(flight_id, outboundFlight.seats_available - pax);

    if (return_flight_id && returnFlight) {
      await flightRepo.updateSeatsAvailable(return_flight_id, returnFlight.seats_available - pax);
    }

    const auditRepo = new AuditRepository();
    await auditRepo.log(
      user.userId,
      'CREATE_BOOKING',
      'booking',
      booking.id,
      {
        pnr,
        trip_type: return_flight_id ? 'ROUND_TRIP' : 'ONE_WAY',
        flight_id,
        return_flight_id,
        cabin_class,
        pax,
        price: finalPrice
      }
    );

    logger.info({
      bookingId: booking.id,
      pnr,
      userId: user.userId,
      tripType: return_flight_id ? 'ROUND_TRIP' : 'ONE_WAY'
    }, 'Booking created');

    return successResponse({
      ...booking,
      trip_type: return_flight_id ? 'ROUND_TRIP' : 'ONE_WAY',
      return_flight_id: return_flight_id || null,
    });
  } catch (error) {
    logger.error({ error }, 'Create booking error');
    return errorResponse('BOOKING_ERROR', 'Failed to create booking', 500);
  }
});

export const GET = requireAuth(async (req: NextRequest, user) => {
  try {
    const bookingRepo = new BookingRepository();
    const bookings = await bookingRepo.findByUserId(user.userId);

    return successResponse(bookings);
  } catch (error) {
    logger.error({ error }, 'Get bookings error');
    return errorResponse('FETCH_ERROR', 'Failed to fetch bookings', 500);
  }
});
