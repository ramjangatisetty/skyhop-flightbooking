import { NextRequest } from 'next/server';
import { CreateFlightSchema } from '@/types/dto';
import { FlightRepository, AuditRepository } from '@/repositories';
import { successResponse, errorResponse, validationError } from '@/lib/response';
import { requireRole } from '@/lib/middleware';
import { logger } from '@/lib/logger';

export const GET = requireRole(['ADMIN', 'OPS'])(async (req: NextRequest, user) => {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const flightRepo = new FlightRepository();
    const flights = await flightRepo.findAll({ limit, offset });

    return successResponse(flights, undefined, { page: offset / limit + 1, limit, total: flights.length });
  } catch (error) {
    logger.error({ error }, 'Admin get flights error');
    return errorResponse('FETCH_ERROR', 'Failed to fetch flights', 500);
  }
});

export const POST = requireRole(['ADMIN', 'OPS'])(async (req: NextRequest, user) => {
  try {
    const body = await req.json();
    const validation = CreateFlightSchema.safeParse(body);

    if (!validation.success) {
      return validationError(validation.error.errors);
    }

    const flightRepo = new FlightRepository();
    const flight = await flightRepo.create(validation.data);

    const auditRepo = new AuditRepository();
    await auditRepo.log(
      user.userId,
      'CREATE_FLIGHT',
      'flight',
      flight.id,
      { flight_no: flight.flight_no }
    );

    logger.info({ flightId: flight.id, userId: user.userId }, 'Flight created');

    return successResponse(flight);
  } catch (error) {
    logger.error({ error }, 'Admin create flight error');
    return errorResponse('CREATE_ERROR', 'Failed to create flight', 500);
  }
});
