import { NextRequest } from 'next/server';
import { AuditRepository } from '@/repositories';
import { successResponse, errorResponse } from '@/lib/response';
import { requireRole } from '@/lib/middleware';
import { logger } from '@/lib/logger';

export const GET = requireRole(['ADMIN', 'OPS'])(async (req: NextRequest, user) => {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');

    const auditRepo = new AuditRepository();
    const logs = await auditRepo.findAll({ limit, offset });

    return successResponse(logs, undefined, { page: offset / limit + 1, limit, total: logs.length });
  } catch (error) {
    logger.error({ error }, 'Admin get audit logs error');
    return errorResponse('FETCH_ERROR', 'Failed to fetch audit logs', 500);
  }
});
