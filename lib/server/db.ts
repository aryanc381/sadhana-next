import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import { env } from './env';

// One client per server instance (survives dev hot reloads).
const globalCache = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalCache.prisma ?? new PrismaClient({ adapter: new PrismaPg({ connectionString: env.DATABASE_URL }) });

if (process.env.NODE_ENV !== 'production') globalCache.prisma = db;
