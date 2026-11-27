import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import poshRoutes from './routes/poshRoutes.js';

export const app = express();


// Trust reverse proxies if running behind one (e.g. Nginx / load balancer)
app.set('trust proxy', 1);

// 1. Security Headers
app.use(
  helmet({
    contentSecurityPolicy: false, // Let frontend assets load seamlessly
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// 2. CORS Policy
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin)
      if (!origin) return callback(null, true);
      
      const allowedOrigins = [
        env.CLIENT_ORIGIN,
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:8080',
        'http://127.0.0.1:8080',
      ];

      // Allow same-origin, configured origin, or vercel preview domains if applicable
      if (allowedOrigins.includes(origin) || (origin && origin.endsWith('.vercel.app'))) {
        return callback(null, true);
      }
      return callback(new Error('CORS access blocked by policy.'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// 3. Body Parsers with tight limits
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));

// 4. API Routes
app.use('/api', enquiryRoutes);
app.use('/api', poshRoutes);


// 5. 404 Handler for undefined API routes
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Requested API endpoint not found.',
  });
});

// 6. Centralized Safe Error Handler
app.use((err, req, res, next) => {
  // Log full error details on the server for diagnostics
  console.error('[Server Error]', {
    path: req.originalUrl,
    method: req.method,
    message: err.message,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages[0] || 'Validation error.',
      errors: messages,
    });
  }

  // Mongoose Duplicate Key Error
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A record with duplicate identifiers already exists.',
    });
  }

  // CORS Error
  if (err.message && err.message.includes('CORS')) {
    return res.status(403).json({
      success: false,
      message: 'Cross-origin request blocked.',
    });
  }

  // Generic Safe Server Error (Never expose stack traces or DB credentials)
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500
      ? 'A server error occurred while processing your enquiry. Please try again or call our office at 9354870783.'
      : err.message,
  });
});

export default app;
