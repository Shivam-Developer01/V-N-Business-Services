import { app } from '../server/app.js';

/**
 * Vercel Serverless Function Handler
 * Automatically handles all /api/* requests routed through vercel.json.
 * Email-only architecture: Dispatches directly to Express without database connection.
 */
export default function handler(req, res) {
  return app(req, res);
}
