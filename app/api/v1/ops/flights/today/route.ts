import { NextRequest } from 'next/server';
import { FlightRepository } from '@/repositories';
import { successResponse, errorResponse } from '@/lib/response';
import { requireRole } from '@/lib/middleware';
import { logger } from '@/lib/logger';

export const GET = requireRole(['ADMIN', 'OPS'])(async (req: NextRequest, user) => {
  try {
    const flightRepo = new FlightRepository();
    const flights = await flightRepo.getTodaysFlights();

    return successResponse(flights);
  } catch (error) {
    logger.error({ error }, 'Ops get todays flights error');
    return errorResponse('FETCH_ERROR', 'Failed to fetch today\'s flights', 500);
  }
});
