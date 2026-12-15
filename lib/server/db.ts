import mongoose from 'mongoose';
import { env } from './env';

// Cache the connection across hot reloads and warm serverless invocations.
const globalCache = globalThis as unknown as { __mongoose?: Promise<typeof mongoose> };

export const connectDB = () => {
  if (!env.MONGO_URI) throw new Error('MONGO_URI is required');
  globalCache.__mongoose ??= mongoose.connect(env.MONGO_URI, { bufferCommands: false }).catch((error) => {
    globalCache.__mongoose = undefined;
    throw error;
  });
  return globalCache.__mongoose;
};
