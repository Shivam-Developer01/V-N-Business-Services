import { app } from '../server/app.js';
import { connectDB } from '../server/config/db.js';

/**
 * Vercel Serverless Function Handler
 * Automatically handles all /api/* requests routed through vercel.json.
 * Ensures the database connection is initialized and reused across warm serverless invocations.
 */
export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (dbErr) {
    console.error('[Vercel Handler] Database connection failure:', dbErr.message);
    return res.status(503).json({
      success: false,
      message: 'Database service is temporarily unavailable. Please try again shortly.',
    });
  }

  return app(req, res);
}
