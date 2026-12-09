import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { AppConfig, loadConfig } from './config/env.js';
import { DatabaseRepository } from './db/repository.js';
import { createSupabaseServiceClient } from './db/supabaseClient.js';
import { SupabaseRepository } from './db/supabaseRepository.js';
import { errorHandler, notFoundHandler, AppError } from './middleware/errorHandler.js';
import { createRateLimiters } from './middleware/rateLimit.js';
import { buildApiRouter } from './routes/index.js';

export interface CreateAppOptions {
  config?: AppConfig;
  repository?: DatabaseRepository | null;
}

export function createApp(options: CreateAppOptions = {}) {
  const config = options.config ?? loadConfig();

  let repo: DatabaseRepository | null;
  if (options.repository !== undefined) {
    repo = options.repository;
  } else {
    const supabaseClient = createSupabaseServiceClient(config);
    repo = supabaseClient
      ? new SupabaseRepository(supabaseClient, config.supabaseStorageBucket)
      : null;
  }

  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    }),
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow server-to-server, curl, or same-origin requests with no Origin header
        if (!origin) return callback(null, true);
        if (config.corsOrigins.includes(origin)) return callback(null, true);
        return callback(new AppError(403, 'CORS_FORBIDDEN', `Origin ${origin} not allowed by CORS policy.`));
      },
      credentials: true,
    }),
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  const limiters = createRateLimiters(config.nodeEnv === 'test');
  app.use('/api', limiters.generalLimiter);
  app.use('/api', buildApiRouter(config, repo));

  // Optional static frontend serving in production if dist/ exists
  if (config.serveFrontend) {
    const distDir = path.resolve(process.cwd(), '../dist');
    const indexHtml = path.join(distDir, 'index.html');
    if (fs.existsSync(indexHtml)) {
      app.use(express.static(distDir));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api/')) return next();
        res.sendFile(indexHtml);
      });
    }
  } else {
    app.get('/', (_req, res) => {
      res.status(200).json({
        success: true,
        service: 'RATHORE SURGICAL Backend API',
        health: '/api/health',
        databaseConfigured: config.isSupabaseConfigured,
      });
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler(config.nodeEnv === 'production'));

  return { app, config, repo };
}
