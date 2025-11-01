import { Airport } from '@/types/database';
import { BaseRepository } from './base.repository';

export class AirportRepository extends BaseRepository<Airport> {
  constructor() {
    super('airports');
  }

  async findByCode(code: string): Promise<Airport | null> {
    const { data, error } = await this.client
      .from(this.tableName)
      .select('*')
      .eq('code', code)
      .maybeSingle();

    if (error) throw error;
    return data as Airport | null;
  }

  async searchByCity(searchTerm: string): Promise<Airport[]> {
    const { data, error } = await this.client
      .from(this.tableName)
      .select('*')
      .or(`city.ilike.%${searchTerm}%,country.ilike.%${searchTerm}%,code.ilike.%${searchTerm}%`)
      .limit(10);

    if (error) throw error;
    return data as Airport[];
  }
}
