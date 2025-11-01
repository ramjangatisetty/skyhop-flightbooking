import { NextRequest } from 'next/server';
import { BookingRepository, AuditRepository } from '@/repositories';
import { successResponse, errorResponse, notFoundError } from '@/lib/response';
import { authenticate } from '@/lib/middleware';
import { logger } from '@/lib/logger';
import { getSupabaseClient } from '@/lib/supabase';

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
      return errorResponse('FORBIDDEN', 'You do not have permission to confirm this booking', 403);
    }

    if (booking.status !== 'HOLD') {
      return errorResponse('INVALID_STATUS', `Booking is already ${booking.status}`, 400);
    }

    const mockPaymentResponse = {
      transaction_id: `txn_${Date.now()}`,
      status: 'SUCCESS',
      timestamp: new Date().toISOString(),
    };

    const supabase = getSupabaseClient();
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .insert({
        booking_id: bookingId,
        amount: booking.price,
        currency: 'USD',
        status: 'SUCCESS',
        provider_response: mockPaymentResponse,
      })
      .select()
      .single();

    if (paymentError) {
      throw paymentError;
    }

    const updatedBooking = await bookingRepo.updateStatus(bookingId, 'CONFIRMED');

    const auditRepo = new AuditRepository();
    await auditRepo.log(
      user.userId,
      'CONFIRM_BOOKING',
      'booking',
      bookingId,
      { pnr: booking.pnr, payment_id: payment.id }
    );

    logger.info({ bookingId, pnr: booking.pnr, userId: user.userId }, 'Booking confirmed');

    return successResponse({
      booking: updatedBooking,
      payment,
    });
  } catch (error) {
    logger.error({ error }, 'Confirm booking error');
    return errorResponse('CONFIRM_ERROR', 'Failed to confirm booking', 500);
  }
}
