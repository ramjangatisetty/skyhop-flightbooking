import { supabase } from '@/lib/supabase';
import { FlightSearchDTO } from '@/types/dto';
import { Flight } from '@/types/database';
import { IFlightRepository } from '../interfaces/flight.interface';

export class PostgresFlightRepository implements IFlightRepository {
  async search(params: FlightSearchDTO): Promise<Flight[]> {
    const { from, to, date, cabin, pax } = params;

    let query = supabase
      .from('flights')
      .select('*')
      .eq('from_airport', from)
      .eq('to_airport', to)
      .gte('depart_at', `${date}T00:00:00`)
      .lte('depart_at', `${date}T23:59:59`)
      .in('status', ['ON_TIME', 'DELAYED'])
      .order('depart_at', { ascending: true });

    if (pax) {
      query = query.gte('seats_available', pax);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Search failed: ${error.message}`);
    }

    return data as Flight[];
  }

  async findById(id: string): Promise<Flight | null> {
    const { data, error } = await supabase
      .from('flights')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new Error(`Find by ID failed: ${error.message}`);
    }

    return data as Flight | null;
  }

  async findAll(): Promise<Flight[]> {
    const { data, error } = await supabase
      .from('flights')
      .select('*')
      .order('depart_at', { ascending: true });

    if (error) {
      throw new Error(`Find all failed: ${error.message}`);
    }

    return data as Flight[];
  }

  async create(flight: Omit<Flight, 'id' | 'created_at' | 'updated_at'>): Promise<Flight> {
    const { data, error } = await supabase
      .from('flights')
      .insert(flight)
      .select()
      .single();

    if (error) {
      throw new Error(`Create failed: ${error.message}`);
    }

    return data as Flight;
  }

  async update(id: string, flight: Partial<Flight>): Promise<Flight> {
    const { data, error } = await supabase
      .from('flights')
      .update(flight)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Update failed: ${error.message}`);
    }

    return data as Flight;
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('flights')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`Delete failed: ${error.message}`);
    }
  }

  async updateSeatsAvailable(id: string, seats: number): Promise<void> {
    const { error } = await supabase
      .from('flights')
      .update({ seats_available: seats })
      .eq('id', id);

    if (error) {
      throw new Error(`Update seats failed: ${error.message}`);
    }
  }

  async updateStatus(id: string, status: Flight['status']): Promise<void> {
    const { error } = await supabase
      .from('flights')
      .update({ status })
      .eq('id', id);

    if (error) {
      throw new Error(`Update status failed: ${error.message}`);
    }
  }

  async findByDateRange(fromDate: string, toDate: string): Promise<Flight[]> {
    const { data, error } = await supabase
      .from('flights')
      .select('*')
      .gte('depart_at', fromDate)
      .lte('depart_at', toDate)
      .order('depart_at', { ascending: true });

    if (error) {
      throw new Error(`Find by date range failed: ${error.message}`);
    }

    return data as Flight[];
  }
}
