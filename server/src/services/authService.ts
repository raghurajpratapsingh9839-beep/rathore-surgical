import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppConfig } from '../config/env.js';
import { DatabaseRepository } from '../db/repository.js';
import { AppError } from '../middleware/errorHandler.js';
import { JwtClaims } from '../middleware/auth.js';

export class AuthService {
  constructor(
    private readonly repo: DatabaseRepository | null,
    private readonly config: AppConfig,
  ) {}

  private assertReady(): DatabaseRepository {
    if (!this.repo) {
      throw new AppError(
        503,
        'DATABASE_NOT_CONFIGURED',
        'Supabase PostgreSQL is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.',
      );
    }
    if (!this.config.jwtSecret || this.config.jwtSecret.length < 16) {
      throw new AppError(
        503,
        'AUTH_NOT_CONFIGURED',
        'JWT_SECRET is missing or shorter than 16 characters in .env.',
      );
    }
    return this.repo;
  }

  async login(params: { email: string; password: string; ipHash: string }) {
    const repo = this.assertReady();
    const admin = await repo.findAdminByEmail(params.email);

    if (!admin) {
      await repo.logActivity({
        actorEmail: params.email.toLowerCase(),
        action: 'ADMIN_LOGIN_FAILED',
        entityType: 'admin_users',
        metadata: { reason: 'unknown_email' },
        ipHash: params.ipHash,
      });
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    if (!admin.isActive) {
      await repo.logActivity({
        actorAdminId: admin.id,
        actorEmail: admin.email,
        action: 'ADMIN_LOGIN_FAILED',
        entityType: 'admin_users',
        entityId: admin.id,
        metadata: { reason: 'account_inactive' },
        ipHash: params.ipHash,
      });
      throw new AppError(403, 'ACCOUNT_DISABLED', 'This admin account is disabled.');
    }

    const passwordMatches = await bcrypt.compare(params.password, admin.passwordHash);
    if (!passwordMatches) {
      await repo.logActivity({
        actorAdminId: admin.id,
        actorEmail: admin.email,
        action: 'ADMIN_LOGIN_FAILED',
        entityType: 'admin_users',
        entityId: admin.id,
        metadata: { reason: 'wrong_password' },
        ipHash: params.ipHash,
      });
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }

    await repo.updateAdminLastLogin(admin.id);

    const claims: JwtClaims = {
      sub: admin.id,
      email: admin.email,
      role: admin.role,
    };

    const token = jwt.sign(claims, this.config.jwtSecret!, {
      expiresIn: this.config.jwtExpiresIn as jwt.SignOptions['expiresIn'],
    });

    await repo.logActivity({
      actorAdminId: admin.id,
      actorEmail: admin.email,
      action: 'ADMIN_LOGIN',
      entityType: 'admin_users',
      entityId: admin.id,
      ipHash: params.ipHash,
    });

    return {
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role,
      },
    };
  }
}
