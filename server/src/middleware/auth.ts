import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AppConfig } from '../config/env.js';
import { AdminRole, DatabaseRepository } from '../db/repository.js';
import { AppError } from './errorHandler.js';

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
}

export interface JwtClaims {
  sub: string;
  email: string;
  role: AdminRole;
}

declare global {
  namespace Express {
    interface Request {
      admin?: AuthenticatedAdmin;
    }
  }
}

export function extractAuthToken(req: Request, cookieName: string): string | null {
  const cookieToken = req.cookies?.[cookieName];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer.length > 0) return bearer;
  }

  return null;
}

export function createAuthMiddleware(config: AppConfig, repo: DatabaseRepository | null) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (!repo) {
        throw new AppError(
          503,
          'DATABASE_NOT_CONFIGURED',
          'Supabase PostgreSQL credentials are not configured on the server.',
        );
      }

      if (!config.jwtSecret || config.jwtSecret.length < 16) {
        throw new AppError(
          503,
          'AUTH_NOT_CONFIGURED',
          'Server JWT_SECRET is missing or too short (minimum 16 characters).',
        );
      }

      const token = extractAuthToken(req, config.cookieName);
      if (!token) {
        throw new AppError(401, 'UNAUTHORIZED', 'Authentication required. Please log in as admin.');
      }

      let decoded: JwtClaims;
      try {
        decoded = jwt.verify(token, config.jwtSecret) as JwtClaims;
      } catch {
        throw new AppError(401, 'INVALID_TOKEN', 'Session is invalid or expired. Please sign in again.');
      }

      const admin = await repo.findAdminById(decoded.sub);
      if (!admin || !admin.isActive) {
        throw new AppError(401, 'ACCOUNT_DISABLED', 'Admin account is inactive or no longer exists.');
      }

      req.admin = {
        id: admin.id,
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role,
      };
      next();
    } catch (err) {
      next(err);
    }
  };
}
