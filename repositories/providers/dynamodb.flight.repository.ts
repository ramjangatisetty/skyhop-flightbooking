import { FlightSearchDTO } from '@/types/dto';
import { Flight } from '@/types/database';
import { IFlightRepository } from '../interfaces/flight.interface';

export class DynamoDBFlightRepository implements IFlightRepository {
  private tableName = process.env.DYNAMODB_FLIGHTS_TABLE || 'flights';

  async search(params: FlightSearchDTO): Promise<Flight[]> {
    throw new Error('DynamoDB implementation not yet available. Set DB_PROVIDER=postgres to use Supabase.');
  }

  async findById(id: string): Promise<Flight | null> {
    throw new Error('DynamoDB implementation not yet available. Set DB_PROVIDER=postgres to use Supabase.');
  }

  async findAll(): Promise<Flight[]> {
    throw new Error('DynamoDB implementation not yet available. Set DB_PROVIDER=postgres to use Supabase.');
  }

  async create(flight: Omit<Flight, 'id' | 'created_at' | 'updated_at'>): Promise<Flight> {
    throw new Error('DynamoDB implementation not yet available. Set DB_PROVIDER=postgres to use Supabase.');
  }

  async update(id: string, flight: Partial<Flight>): Promise<Flight> {
    throw new Error('DynamoDB implementation not yet available. Set DB_PROVIDER=postgres to use Supabase.');
  }

  async delete(id: string): Promise<void> {
    throw new Error('DynamoDB implementation not yet available. Set DB_PROVIDER=postgres to use Supabase.');
  }

  async updateSeatsAvailable(id: string, seats: number): Promise<void> {
    throw new Error('DynamoDB implementation not yet available. Set DB_PROVIDER=postgres to use Supabase.');
  }

  async updateStatus(id: string, status: Flight['status']): Promise<void> {
    throw new Error('DynamoDB implementation not yet available. Set DB_PROVIDER=postgres to use Supabase.');
  }

  async findByDateRange(fromDate: string, toDate: string): Promise<Flight[]> {
    throw new Error('DynamoDB implementation not yet available. Set DB_PROVIDER=postgres to use Supabase.');
  }
}
