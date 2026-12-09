import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(new AppError(404, 'ROUTE_NOT_FOUND', `Endpoint not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(isProd: boolean) {
  return (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({
        success: false,
        error: {
          code: err.code,
          message: err.message,
          ...(err.details !== undefined && !isProd ? { details: err.details } : {}),
        },
      });
      return;
    }

    if (err instanceof multer.MulterError) {
      const msg =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'Uploaded file exceeds the 5 MB limit.'
          : `Upload error: ${err.message}`;
      res.status(400).json({
        success: false,
        error: {
          code: err.code,
          message: msg,
        },
      });
      return;
    }

    if (err instanceof ZodError) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed.',
          details: err.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
          })),
        },
      });
      return;
    }

    const rawMessage = err instanceof Error ? err.message : 'Unexpected server error';
    if (!isProd) {
      console.error('[Rathore Surgical API Error]', err);
    }

    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: isProd
          ? 'An unexpected server error occurred. Please try again later.'
          : rawMessage,
      },
    });
  };
}
