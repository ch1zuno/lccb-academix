/* Long-running Express + WebSocket entry (Render production & local dev).
 * Boots embedded Postgres automatically when localhost:5432 is unreachable. */
import 'dotenv/config';
import http from 'node:http';
import { ensurePostgres } from './pg-embed.js';
import { config } from './config.js';
import { pool } from './db.js';
import { app, warnPendingMigrations } from './app.js';
import { setupWebSocketServer } from './lib/ws-realtime.js';
import { startLifecycleScheduler, stopLifecycleScheduler } from './lib/sessionLifecycle.js';

ensurePostgres()
  .then(() => {
    const server = http.createServer(app);
    const wss = setupWebSocketServer(server);
    server.listen(config.port, () => {
      console.log('API and Realtime WebSocket ready on port', config.port);
      warnPendingMigrations().catch(() => {});
      startLifecycleScheduler();
    });

    let shuttingDown = false;
    const shutdown = (signal) => {
      if (shuttingDown) return;
      shuttingDown = true;
      console.log(`[server] ${signal} received — shutting down gracefully`);
      stopLifecycleScheduler();
      const forceExit = setTimeout(() => {
        console.error('[server] forced shutdown after 10s timeout');
        process.exit(1);
      }, 10_000);
      forceExit.unref?.();
      try { wss.close(); } catch { /* ignore */ }
      server.close(() => {
        Promise.resolve(pool?.end?.()).catch(() => {}).finally(() => {
          clearTimeout(forceExit);
          process.exit(0);
        });
      });
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  })
  .catch((e) => { console.error('Failed to start database:', e.message); process.exit(1); });
