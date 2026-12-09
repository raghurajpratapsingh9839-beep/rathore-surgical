import { NextFunction, Request, Response } from 'express';
import { AppConfig } from '../config/env.js';
import { AuthService } from '../services/authService.js';
import { hashIp } from '../utils/crypto.js';

export function createAuthController(authService: AuthService, config: AppConfig) {
  return {
    login: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { email, password } = req.body as { email: string; password: string };
        const result = await authService.login({
          email,
          password,
          ipHash: hashIp(req.ip),
        });

        res.cookie(config.cookieName, result.token, {
          httpOnly: true,
          sameSite: 'lax',
          secure: config.nodeEnv === 'production',
          path: '/',
          maxAge: 8 * 60 * 60 * 1000,
        });

        res.status(200).json({
          success: true,
          token: result.token,
          admin: result.admin,
        });
      } catch (err) {
        next(err);
      }
    },

    logout: (_req: Request, res: Response) => {
      res.clearCookie(config.cookieName, {
        httpOnly: true,
        sameSite: 'lax',
        secure: config.nodeEnv === 'production',
        path: '/',
      });
      res.status(200).json({ success: true, message: 'Logged out successfully.' });
    },

    me: (req: Request, res: Response) => {
      res.status(200).json({
        success: true,
        admin: req.admin,
      });
    },
  };
}
