import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Establish the MongoDB connection via Mongoose.
 * Enforces strictQuery so unknown filter fields cannot accidentally match all documents.
 */
export const connectDB = async () => {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('error', (err) => {
    console.error('[db] MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] MongoDB disconnected.');
  });

  const conn = await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`[db] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

/**
 * Returns a human-readable connection state for the /api/health endpoint.
 */
export const getDBStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
};
