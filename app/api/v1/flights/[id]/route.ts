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

    return successResponse(flight);
  } catch (error) {
    logger.error({ error, flightId: params.id }, 'Get flight error');
    return errorResponse('FETCH_ERROR', 'Failed to fetch flight', 500);
  }
}
