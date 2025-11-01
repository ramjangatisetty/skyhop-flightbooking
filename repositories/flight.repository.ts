import { Flight, CabinClass, FlightStatus } from '@/types/database';
import { BaseRepository } from './base.repository';

export interface FlightSearchParams {
  from: string;
  to: string;
  date: string;
  cabin?: CabinClass;
  pax?: number;
}

export class FlightRepository extends BaseRepository<Flight> {
  constructor() {
    super('flights');
  }

  async search(params: FlightSearchParams): Promise<Flight[]> {
    const startOfDay = new Date(params.date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(params.date);
    endOfDay.setHours(23, 59, 59, 999);

    let query = this.client
      .from(this.tableName)
      .select('*')
      .eq('from_airport', params.from)
      .eq('to_airport', params.to)
      .gte('depart_at', startOfDay.toISOString())
      .lte('depart_at', endOfDay.toISOString())
      .in('status', ['ON_TIME', 'DELAYED']);

    if (params.pax) {
      query = query.gte('seats_available', params.pax);
    }

    query = query.order('depart_at', { ascending: true });

    const { data, error } = await query;

    if (error) throw error;
    return data as Flight[];
  }

  async updateStatus(id: string, status: FlightStatus): Promise<Flight> {
    return this.update(id, { status } as Partial<Flight>);
  }

  async updateSeatsAvailable(id: string, seats: number): Promise<Flight> {
    return this.update(id, { seats_available: seats } as Partial<Flight>);
  }

  async findByFlightNumber(flightNo: string, date?: string): Promise<Flight[]> {
    let query = this.client
      .from(this.tableName)
      .select('*')
      .eq('flight_no', flightNo);

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      query = query
        .gte('depart_at', startOfDay.toISOString())
        .lte('depart_at', endOfDay.toISOString());
    }

    const { data, error } = await query;

    if (error) throw error;
    return data as Flight[];
  }

  async getTodaysFlights(): Promise<Flight[]> {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const { data, error } = await this.client
      .from(this.tableName)
      .select('*')
      .gte('depart_at', startOfDay.toISOString())
      .lte('depart_at', endOfDay.toISOString())
      .order('depart_at', { ascending: true });

    if (error) throw error;
    return data as Flight[];
  }
}
