import { app } from './app.js';
import { env } from './config/env.js';

async function startServer() {
  try {
    // Start HTTP Server directly (Email-only architecture, no database dependency)
    const server = app.listen(env.PORT, () => {
      console.log(`[Server] V & N Business Services API running on port ${env.PORT} (${env.NODE_ENV})`);
      console.log(`[Server] Health check: http://localhost:${env.PORT}/api/health`);
    });

    // Graceful Shutdown Handlers
    const shutdown = async (signal) => {
      console.log(`\n[Server] Received ${signal}. Closing HTTP server gracefully...`);
      server.close(() => {
        console.log('[Server] HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[Server] Fatal startup error:', error.message);
    process.exit(1);
  }
}

startServer();
