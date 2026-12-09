import { NextFunction, Request, Response } from 'express';
import { DatabaseRepository } from '../db/repository.js';
import { AppError } from '../middleware/errorHandler.js';

export function createAdminController(repo: DatabaseRepository | null) {
  const assertRepo = (): DatabaseRepository => {
    if (!repo) {
      throw new AppError(
        503,
        'DATABASE_NOT_CONFIGURED',
        'Supabase PostgreSQL credentials are missing.',
      );
    }
    return repo;
  };

  return {
    dashboard: async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const overview = await assertRepo().getDashboardOverview();
        res.status(200).json({ success: true, overview });
      } catch (err) {
        next(err);
      }
    },

    activity: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const rawLimit = Number(req.query.limit ?? 50);
        const limit = Number.isFinite(rawLimit) ? Math.min(200, Math.max(1, rawLimit)) : 50;
        const logs = await assertRepo().listActivityLogs(limit);
        res.status(200).json({ success: true, logs });
      } catch (err) {
        next(err);
      }
    },
  };
}
