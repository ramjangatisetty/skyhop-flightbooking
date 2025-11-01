import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    checks: {
      database: 'unknown',
    },
  };

  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('airports').select('code').limit(1);

    health.checks.database = error ? 'unhealthy' : 'healthy';

    if (error) {
      health.status = 'degraded';
    }
  } catch (error) {
    health.checks.database = 'unhealthy';
    health.status = 'unhealthy';
  }

  const statusCode = health.status === 'healthy' ? 200 : 503;

  return NextResponse.json(health, { status: statusCode });
}
