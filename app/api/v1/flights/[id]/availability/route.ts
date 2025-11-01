import { NextRequest } from 'next/server';
import { FlightRepository } from '@/repositories';
import { successResponse, notFoundError, errorResponse } from '@/lib/response';
import { logger } from '@/lib/logger';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const flightRepo = new FlightRepository();
    const flight = await flightRepo.findById(params.id);

    if (!flight) {
      return notFoundError('Flight');
    }

    const availability = {
      flight_id: flight.id,
      seats_total: flight.seats_total,
      seats_available: flight.seats_available,
      is_available: flight.seats_available > 0 && flight.status === 'ON_TIME',
      status: flight.status,
    };

    return successResponse(availability);
  } catch (error) {
    logger.error({ error, flightId: params.id }, 'Get availability error');
    return errorResponse('FETCH_ERROR', 'Failed to fetch availability', 500);
  }
}
