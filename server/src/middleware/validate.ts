import { NextFunction, Request, Response } from 'express';
import { ZodTypeAny } from 'zod';
import { AppError } from './errorHandler.js';

export function validateBody(schema: ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const details = parsed.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      }));
      next(new AppError(400, 'VALIDATION_ERROR', details[0]?.message || 'Invalid request body.', details));
      return;
    }
    req.body = parsed.data;
    next();
  };
}

export function validateQuery(schema: ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      const details = parsed.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      }));
      next(new AppError(400, 'VALIDATION_ERROR', details[0]?.message || 'Invalid query parameters.', details));
      return;
    }
    req.query = parsed.data as unknown as Request['query'];
    next();
  };
}

export function validateParams(schema: ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.params);
    if (!parsed.success) {
      next(new AppError(400, 'INVALID_PARAMS', 'Invalid URL parameter.'));
      return;
    }
    req.params = parsed.data as unknown as Request['params'];
    next();
  };
}
