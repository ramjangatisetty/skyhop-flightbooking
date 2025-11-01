import { NextRequest } from 'next/server';
import { UpdateFlightSchema } from '@/types/dto';
import { FlightRepository, AuditRepository } from '@/repositories';
import { successResponse, errorResponse, validationError, notFoundError } from '@/lib/response';
import { authenticate } from '@/lib/middleware';
import { logger } from '@/lib/logger';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = authenticate(req);
  if (!user || !['ADMIN', 'OPS'].includes(user.role)) {
    return errorResponse('FORBIDDEN', 'Insufficient permissions', 403);
  }
  try {
    const body = await req.json();
    const validation = UpdateFlightSchema.safeParse(body);

    if (!validation.success) {
      return validationError(validation.error.errors);
    }

    const flightRepo = new FlightRepository();
    const existingFlight = await flightRepo.findById(params.id);

    if (!existingFlight) {
      return notFoundError('Flight');
    }

    const flight = await flightRepo.update(params.id, validation.data);

    const auditRepo = new AuditRepository();
    await auditRepo.log(
      user.userId,
      'UPDATE_FLIGHT',
      'flight',
      flight.id,
      { flight_no: flight.flight_no, updates: validation.data }
    );

    logger.info({ flightId: flight.id, userId: user.userId }, 'Flight updated');

    return successResponse(flight);
  } catch (error) {
    logger.error({ error }, 'Admin update flight error');
    return errorResponse('UPDATE_ERROR', 'Failed to update flight', 500);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = authenticate(req);
  if (!user || user.role !== 'ADMIN') {
    return errorResponse('FORBIDDEN', 'Insufficient permissions', 403);
  }
  try {
    const flightRepo = new FlightRepository();
    const existingFlight = await flightRepo.findById(params.id);

    if (!existingFlight) {
      return notFoundError('Flight');
    }

    await flightRepo.delete(params.id);

    const auditRepo = new AuditRepository();
    await auditRepo.log(
      user.userId,
      'DELETE_FLIGHT',
      'flight',
      params.id,
      { flight_no: existingFlight.flight_no }
    );

    logger.info({ flightId: params.id, userId: user.userId }, 'Flight deleted');

    return successResponse({ message: 'Flight deleted successfully' });
  } catch (error) {
    logger.error({ error }, 'Admin delete flight error');
    return errorResponse('DELETE_ERROR', 'Failed to delete flight', 500);
  }
}
