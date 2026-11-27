import { app } from '../server/app.js';
import { connectDB, getDBStatus } from '../server/config/db.js';

/**
 * Vercel Serverless Function Handler
 * Automatically handles all /api/* requests routed through vercel.json.
 * Ensures the database connection is initialized and reused across warm serverless invocations.
 */
export default async function handler(req, res) {
  // Safe diagnostic log of incoming invocation (sanitized, no user body/PII)
  console.log('[Serverless Invocation]', {
    method: req.method,
    url: req.url,
    hasMongoUriEnv: Boolean(process.env.MONGODB_URI),
    nodeEnv: process.env.NODE_ENV,
  });

  try {
    await connectDB();
  } catch (dbErr) {
    const dbStatus = getDBStatus();
    console.error('[Serverless Database Error]', {
      method: req.method,
      url: req.url,
      category: dbErr.category || 'DATABASE_INIT_FAILURE',
      errorName: dbErr.name,
      errorMessage: dbErr.message,
      dbState: dbStatus.state,
      hasMongoUri: Boolean(process.env.MONGODB_URI),
    });

    return res.status(503).json({
      success: false,
      message: 'Database service is temporarily unavailable. Please try again shortly.',
    });
  }

  return app(req, res);
}
