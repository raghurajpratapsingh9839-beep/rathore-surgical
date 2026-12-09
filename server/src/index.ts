import { createApp } from './app.js';

const { app, config } = createApp();

const server = app.listen(config.port, () => {
  console.log(`[Rathore Surgical API] Listening on http://localhost:${config.port}`);
  if (config.isSupabaseConfigured) {
    console.log('[Rathore Surgical API] Supabase client initialized (server-side service role).');
  } else {
    console.warn(
      '[Rathore Surgical API] Supabase credentials NOT configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.',
    );
  }
});

const shutdown = (signal: string) => {
  console.log(`[Rathore Surgical API] ${signal} received, closing server...`);
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
