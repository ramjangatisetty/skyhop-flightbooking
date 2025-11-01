import { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from '@/lib/supabase';

export abstract class BaseRepository<T> {
  protected client: SupabaseClient;
  protected tableName: string;

  constructor(tableName: string, client?: SupabaseClient) {
    this.tableName = tableName;
    this.client = client || getSupabaseClient();
  }

  async findAll(options?: { limit?: number; offset?: number }): Promise<T[]> {
    let query = this.client.from(this.tableName).select('*');

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    if (options?.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 10) - 1);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data as T[];
  }

  async findById(id: string): Promise<T | null> {
    const { data, error } = await this.client
      .from(this.tableName)
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data as T | null;
  }

  async create(entity: Partial<T>): Promise<T> {
    const { data, error } = await this.client
      .from(this.tableName)
      .insert(entity)
      .select()
      .single();

    if (error) throw error;
    return data as T;
  }

  async update(id: string, entity: Partial<T>): Promise<T> {
    const { data, error } = await this.client
      .from(this.tableName)
      .update(entity)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as T;
  }

  async delete(id: string): Promise<void> {
    const { error } = await this.client
      .from(this.tableName)
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
}
