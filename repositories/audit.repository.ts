import { AuditLog } from '@/types/database';
import { BaseRepository } from './base.repository';

export class AuditRepository extends BaseRepository<AuditLog> {
  constructor() {
    super('audit_logs');
  }

  async log(
    actorUserId: string | null,
    action: string,
    entityType: string,
    entityId: string | null,
    meta?: Record<string, any>
  ): Promise<AuditLog> {
    return this.create({
      actor_user_id: actorUserId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      meta,
    } as Partial<AuditLog>);
  }

  async findByEntity(entityType: string, entityId: string): Promise<AuditLog[]> {
    const { data, error } = await this.client
      .from(this.tableName)
      .select('*')
      .eq('entity_type', entityType)
      .eq('entity_id', entityId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as AuditLog[];
  }

  async findByActor(actorUserId: string, options?: { limit?: number; offset?: number }): Promise<AuditLog[]> {
    let query = this.client
      .from(this.tableName)
      .select('*')
      .eq('actor_user_id', actorUserId)
      .order('created_at', { ascending: false });

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    if (options?.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 10) - 1);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data as AuditLog[];
  }
}
