import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env.js';

// If DNS resolution fails on some Windows/ISP networks with SRV records, fallback to reliable public DNS resolvers
try {
  const currentServers = dns.getServers();
  if (!currentServers || currentServers.length === 0 || currentServers.includes('127.0.0.1')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
} catch {
  // Ignore DNS config errors if restricted in execution environment
}

/**
 * Global cache for Mongoose connection in Serverless environments.
 * Prevents multiple connections during serverless cold/warm invocations.
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is required but not configured.');
  }

  // If already connected, return existing connection
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  // If a connection attempt is in progress, wait for it
  if (!cached.promise) {
    const opts = {
      serverSelectionTimeoutMS: 10000,
      autoIndex: env.NODE_ENV !== 'production', // Avoid building indexes on every serverless invocation in production
      maxPoolSize: 10,
    };

    cached.promise = mongoose.connect(env.MONGODB_URI, opts)
      .then((m) => {
        // Safe logging without credentials or connection string
        const host = m.connection.host || 'MongoDB Host';
        const dbName = m.connection.name || 'default';
        console.log(`[Database] MongoDB connected successfully to ${host}/${dbName}`);
        return m.connection;
      })
      .catch((err) => {
        cached.promise = null;
        console.error('[Database] MongoDB connection error:', err.message);
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
}

mongoose.connection.on('disconnected', () => {
  if (cached) cached.conn = null;
  console.warn('[Database] MongoDB connection lost');
});

mongoose.connection.on('reconnected', () => {
  console.log('[Database] MongoDB reconnected');
});

export function getDBStatus() {
  const states = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'];
  return {
    state: states[mongoose.connection.readyState] || 'Unknown',
    readyState: mongoose.connection.readyState,
    isConnected: mongoose.connection.readyState === 1,
  };
}
