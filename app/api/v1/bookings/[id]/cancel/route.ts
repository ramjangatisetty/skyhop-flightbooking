import { NextRequest } from 'next/server';
import { BookingRepository, FlightRepository, AuditRepository } from '@/repositories';
import { successResponse, errorResponse, notFoundError } from '@/lib/response';
import { authenticate } from '@/lib/middleware';
import { logger } from '@/lib/logger';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const user = authenticate(req);
  if (!user) {
    return errorResponse('UNAUTHORIZED', 'Authentication required', 401);
  }
  try {
    const bookingId = params.id;

    const bookingRepo = new BookingRepository();
    const booking = await bookingRepo.findById(bookingId);

    if (!booking) {
      return notFoundError('Booking');
    }

    if (booking.user_id !== user.userId && user.role !== 'ADMIN') {
      return errorResponse('FORBIDDEN', 'You do not have permission to cancel this booking', 403);
    }

    if (booking.status === 'CANCELLED') {
      return errorResponse('ALREADY_CANCELLED', 'Booking is already cancelled', 400);
    }

    const updatedBooking = await bookingRepo.updateStatus(bookingId, 'CANCELLED');

    const flightRepo = new FlightRepository();
    const flight = await flightRepo.findById(booking.flight_id);

    if (flight) {
      const pax = booking.passengers.length;
      await flightRepo.updateSeatsAvailable(booking.flight_id, flight.seats_available + pax);
    }

    const auditRepo = new AuditRepository();
    await auditRepo.log(
      user.userId,
      'CANCEL_BOOKING',
      'booking',
      bookingId,
      { pnr: booking.pnr, previous_status: booking.status }
    );

    logger.info({ bookingId, pnr: booking.pnr, userId: user.userId }, 'Booking cancelled');

    return successResponse(updatedBooking);
  } catch (error) {
    logger.error({ error }, 'Cancel booking error');
    return errorResponse('CANCEL_ERROR', 'Failed to cancel booking', 500);
  }
}
