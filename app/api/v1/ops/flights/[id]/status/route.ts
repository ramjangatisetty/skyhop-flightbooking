import { NextRequest } from 'next/server';
import { UpdateFlightStatusSchema } from '@/types/dto';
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
    const validation = UpdateFlightStatusSchema.safeParse(body);

    if (!validation.success) {
      return validationError(validation.error.errors);
    }

    const flightRepo = new FlightRepository();
    const existingFlight = await flightRepo.findById(params.id);

    if (!existingFlight) {
      return notFoundError('Flight');
    }

    const flight = await flightRepo.updateStatus(params.id, validation.data.status);

    const auditRepo = new AuditRepository();
    await auditRepo.log(
      user.userId,
      'UPDATE_FLIGHT_STATUS',
      'flight',
      flight.id,
      {
        flight_no: flight.flight_no,
        old_status: existingFlight.status,
        new_status: validation.data.status,
      }
    );

    logger.info(
      { flightId: flight.id, userId: user.userId, status: validation.data.status },
      'Flight status updated'
    );

    return successResponse(flight);
  } catch (error) {
    logger.error({ error }, 'Ops update flight status error');
    return errorResponse('UPDATE_ERROR', 'Failed to update flight status', 500);
  }
}
