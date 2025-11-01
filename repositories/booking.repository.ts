import { Booking, BookingStatus } from '@/types/database';
import { BaseRepository } from './base.repository';

export class BookingRepository extends BaseRepository<Booking> {
  constructor() {
    super('bookings');
  }

  async findByPNR(pnr: string): Promise<Booking | null> {
    const { data, error } = await this.client
      .from(this.tableName)
      .select('*')
      .eq('pnr', pnr)
      .maybeSingle();

    if (error) throw error;
    return data as Booking | null;
  }

  async findByUserId(userId: string, options?: { limit?: number; offset?: number }): Promise<Booking[]> {
    let query = this.client
      .from(this.tableName)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    if (options?.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 10) - 1);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data as Booking[];
  }

  async updateStatus(id: string, status: BookingStatus): Promise<Booking> {
    const { data, error } = await this.client
      .from(this.tableName)
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Booking;
  }

  async findByFlightId(flightId: string): Promise<Booking[]> {
    const { data, error } = await this.client
      .from(this.tableName)
      .select('*')
      .eq('flight_id', flightId)
      .in('status', ['HOLD', 'CONFIRMED']);

    if (error) throw error;
    return data as Booking[];
  }
}
