import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env.js';

// Safe DNS fallback for environments with local stub resolvers (e.g. Windows/some local dev ISPs)
try {
  const currentServers = dns.getServers();
  if (!currentServers || currentServers.length === 0 || currentServers.includes('127.0.0.1')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
} catch {
  // Ignore DNS config restrictions in secure serverless runtimes
}

/**
 * Global cache for Mongoose connection in Serverless environments.
 * Prevents connection churn across warm/cold serverless invocations.
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Categorizes connection errors safely without exposing URI, credentials, or internal topology.
 */
function categorizeMongoError(err) {
  const msg = (err && err.message) ? err.message.toLowerCase() : '';
  const name = (err && err.name) ? err.name : 'UnknownError';

  if (msg.includes('bad auth') || msg.includes('authentication') || name === 'MongoServerError') {
    return 'AUTHENTICATION_FAILURE (Check database user credentials and URL-encoding in MONGODB_URI)';
  }
  if (msg.includes('timed out') || msg.includes('timeout') || name === 'MongooseServerSelectionError') {
    return 'NETWORK_TIMEOUT (Check MongoDB Atlas Network Access whitelist / 0.0.0.0/0 on Vercel)';
  }
  if (msg.includes('querysrv') || msg.includes('dns') || msg.includes('enotfound') || msg.includes('econnrefused')) {
    return 'DNS_RESOLUTION_ERROR (Check cluster hostname and SRV record reachability in MONGODB_URI)';
  }
  return 'GENERIC_DATABASE_ERROR';
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI || env.MONGODB_URI;

  if (!uri || !uri.trim()) {
    const missingErr = new Error('MONGODB_URI is not defined in environment variables.');
    missingErr.category = 'MISSING_ENVIRONMENT_VARIABLE';
    console.error('[Database Diagnostics]', {
      status: 'FAILED',
      category: missingErr.category,
      hasEnvVar: false,
      readyState: mongoose.connection.readyState,
    });
    throw missingErr;
  }

  // 1. If connection already active, reuse immediately
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  // 2. If connection is in progress, reuse the existing promise
  if (!cached.promise) {
    console.log('[Database Diagnostics]', {
      status: 'CONNECTING',
      hasEnvVar: Boolean(uri),
      readyState: mongoose.connection.readyState,
    });

    const opts = {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 10000,
      autoIndex: process.env.NODE_ENV !== 'production' && env.NODE_ENV !== 'production',
      maxPoolSize: 10,
    };

    cached.promise = mongoose.connect(uri, opts)
      .then((m) => {
        const safeHost = m.connection.host || 'cluster';
        const dbName = m.connection.name || 'vn_business_services';
        console.log('[Database Diagnostics]', {
          status: 'CONNECTED',
          hasEnvVar: true,
          readyState: m.connection.readyState,
          host: safeHost,
          database: dbName,
        });
        return m.connection;
      })
      .catch((err) => {
        // Reset cached promise so subsequent requests can retry
        cached.promise = null;
        cached.conn = null;

        const category = categorizeMongoError(err);
        console.error('[Database Diagnostics]', {
          status: 'FAILED',
          category,
          errorName: err.name,
          errorMessage: err.message,
          readyState: mongoose.connection.readyState,
          hasEnvVar: true,
        });

        err.category = category;
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    cached.conn = null;
    throw err;
  }
}

mongoose.connection.on('disconnected', () => {
  if (cached) {
    cached.conn = null;
    cached.promise = null;
  }
  console.warn('[Database Diagnostics] Mongoose disconnected');
});

mongoose.connection.on('reconnected', () => {
  console.log('[Database Diagnostics] Mongoose reconnected');
});

export function getDBStatus() {
  const states = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'];
  return {
    state: states[mongoose.connection.readyState] || 'Unknown',
    readyState: mongoose.connection.readyState,
    isConnected: mongoose.connection.readyState === 1,
  };
}
