import { User, UserRole } from '@/types/database';
import { BaseRepository } from './base.repository';

export class UserRepository extends BaseRepository<User> {
  constructor() {
    super('users');
  }

  async findByEmail(email: string): Promise<User | null> {
    const { data, error } = await this.client
      .from(this.tableName)
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error) throw error;
    return data as User | null;
  }

  async findByRole(role: UserRole): Promise<User[]> {
    const { data, error } = await this.client
      .from(this.tableName)
      .select('*')
      .eq('role', role);

    if (error) throw error;
    return data as User[];
  }

  async updateRole(id: string, role: UserRole): Promise<User> {
    return this.update(id, { role } as Partial<User>);
  }
}
