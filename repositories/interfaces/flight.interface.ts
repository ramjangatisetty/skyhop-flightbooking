import { FlightSearchDTO } from '@/types/dto';
import { Flight } from '@/types/database';

export interface IFlightRepository {
  search(params: FlightSearchDTO): Promise<Flight[]>;
  findById(id: string): Promise<Flight | null>;
  findAll(): Promise<Flight[]>;
  create(flight: Omit<Flight, 'id' | 'created_at' | 'updated_at'>): Promise<Flight>;
  update(id: string, flight: Partial<Flight>): Promise<Flight>;
  delete(id: string): Promise<void>;
  updateSeatsAvailable(id: string, seats: number): Promise<void>;
  updateStatus(id: string, status: Flight['status']): Promise<void>;
  findByDateRange(fromDate: string, toDate: string): Promise<Flight[]>;
}

export default IFlightRepository;
