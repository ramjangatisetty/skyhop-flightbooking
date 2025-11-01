import { NextRequest } from 'next/server';
import { FlightSearchSchema } from '@/types/dto';
import { FlightRepository } from '@/repositories';
import { successResponse, errorResponse, validationError } from '@/lib/response';
import { logger } from '@/lib/logger';
import { cache } from '@/lib/cache';
import { rateLimiter } from '@/lib/rate-limit';

export async function GET(req: NextRequest) {
  const clientIP = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
  const rateLimitKey = `search:${clientIP}`;

  const rateLimit = rateLimiter.check(rateLimitKey, 20, 60);

  if (!rateLimit.allowed) {
    return errorResponse(
      'RATE_LIMIT_EXCEEDED',
      'Too many search requests. Please try again later.',
      429,
      {
        'X-RateLimit-Limit': '20',
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': new Date(rateLimit.resetAt).toISOString(),
      }
    );
  }
  try {
    const { searchParams } = new URL(req.url);

    const params = {
      from: searchParams.get('from'),
      to: searchParams.get('to'),
      date: searchParams.get('date'),
      return_date: searchParams.get('return_date') || undefined,
      trip_type: searchParams.get('trip_type') || 'ONE_WAY',
      cabin: searchParams.get('cabin') || undefined,
      pax: searchParams.get('pax') ? parseInt(searchParams.get('pax')!) : undefined,
    };

    const validation = FlightSearchSchema.safeParse(params);

    if (!validation.success) {
      return validationError(validation.error.errors);
    }

    const cacheKey = `search:${JSON.stringify(validation.data)}`;
    const cached = cache.get(cacheKey);

    if (cached) {
      logger.info({ searchParams: validation.data }, 'Flight search cache hit');
      return successResponse(cached, {
        'X-Cache': 'HIT',
        'X-RateLimit-Remaining': rateLimit.remaining.toString(),
      });
    }

    const flightRepo = new FlightRepository();
    const outboundFlights = await flightRepo.search(validation.data);

    let returnFlights: typeof outboundFlights = [];
    if (validation.data.trip_type === 'ROUND_TRIP' && validation.data.return_date) {
      returnFlights = await flightRepo.search({
        ...validation.data,
        from: validation.data.to,
        to: validation.data.from,
        date: validation.data.return_date,
      });
    }

    const result = {
      trip_type: validation.data.trip_type,
      outbound: outboundFlights,
      return: returnFlights.length > 0 ? returnFlights : undefined,
    };

    cache.set(cacheKey, result, 30);

    logger.info({
      searchParams: validation.data,
      outboundCount: outboundFlights.length,
      returnCount: returnFlights.length
    }, 'Flight search executed');

    return successResponse(result, {
      'X-Cache': 'MISS',
      'X-RateLimit-Remaining': rateLimit.remaining.toString(),
    });
  } catch (error) {
    logger.error({ error }, 'Flight search error');
    return errorResponse('SEARCH_ERROR', 'Failed to search flights', 500);
  }
}
