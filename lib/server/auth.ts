import jwt from 'jsonwebtoken';
import type { NextRequest, NextResponse } from 'next/server';
import { env } from './env';

export const authCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

// Create a JWT for a customer.
export const createToken = (customerId: string) => {
  if (!env.JWT_SECRET) throw new Error('JWT_SECRET is required');
  return jwt.sign({ sub: customerId }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: env.JWT_EXPIRES_IN as Exclude<jwt.SignOptions['expiresIn'], undefined>,
  });
};

export const setAuthCookie = (res: NextResponse, token: string) => {
  res.cookies.set(env.COOKIE_NAME, token, authCookieOptions);
};

export const clearAuthCookie = (res: NextResponse) => {
  res.cookies.set(env.COOKIE_NAME, '', { ...authCookieOptions, maxAge: 0 });
};

// Resolve the customer id from the auth cookie or a Bearer token.
export const getCustomerId = (req: NextRequest): { customerId: string } | { error: string } => {
  const token = req.cookies.get(env.COOKIE_NAME)?.value ?? req.headers.get('authorization')?.replace('Bearer ', '');
  if (!token || !env.JWT_SECRET) return { error: 'Authentication required' };
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    if (typeof payload === 'string' || !payload.sub) throw new Error('Invalid token');
    return { customerId: String(payload.sub) };
  } catch {
    return { error: 'Invalid or expired token' };
  }
};
