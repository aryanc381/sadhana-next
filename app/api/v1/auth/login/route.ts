import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/server/db';
import { setAuthCookie } from '@/lib/server/auth';
import { reply } from '@/lib/server/http';
import { login } from '@/lib/server/services/auth.service';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json().catch(() => ({}));
  if (typeof email !== 'string' || typeof password !== 'string') {
    return reply(400, { message: 'email and password are required' });
  }
  try {
    await connectDB();
    const result = await login(email, password);
    if (!result) return reply(401, { message: 'Invalid email or password' });
    const res = reply(200, { customer: result.customer });
    setAuthCookie(res, result.token);
    return res;
  } catch {
    return reply(500, { message: 'Failed to login' });
  }
}
