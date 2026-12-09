import { Request, Response } from 'express';
import { AppConfig } from '../config/env.js';
import { DatabaseRepository } from '../db/repository.js';

export function createHealthController(config: AppConfig, repo: DatabaseRepository | null) {
  return async (_req: Request, res: Response) => {
    if (!repo) {
      res.status(200).json({
        success: true,
        status: 'degraded',
        timestamp: new Date().toISOString(),
        database: {
          provider: 'supabase',
          configured: false,
          connected: false,
          message:
            'Supabase credentials missing. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.',
        },
        authConfigured: Boolean(config.jwtSecret && config.jwtSecret.length >= 16),
      });
      return;
    }

    const ping = await repo.ping();
    res.status(200).json({
      success: true,
      status: ping.connected ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      database: {
        provider: 'supabase',
        configured: true,
        connected: ping.connected,
        latencyMs: ping.latencyMs,
        message: ping.connected
          ? 'Connected to Supabase PostgreSQL.'
          : `Database connectivity error: ${ping.error || 'Unknown error'}`,
      },
      authConfigured: Boolean(config.jwtSecret && config.jwtSecret.length >= 16),
    });
  };
}
