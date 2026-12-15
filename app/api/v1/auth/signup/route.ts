import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/server/db';
import { setAuthCookie } from '@/lib/server/auth';
import { reply } from '@/lib/server/http';
import { signup } from '@/lib/server/services/auth.service';

export async function POST(req: NextRequest) {
  const { name, email, phone_number, password } = await req.json().catch(() => ({}));
  if (![name, email, phone_number, password].every((value) => typeof value === 'string' && value.trim())) {
    return reply(400, { message: 'name, email, phone_number and password are required' });
  }
  try {
    await connectDB();
    const result = await signup({ name, email, phone_number, password });
    const res = reply(201, { customer: result.customer });
    setAuthCookie(res, result.token);
    return res;
  } catch (error) {
    const exists = error instanceof Error && error.message === 'CUSTOMER_EXISTS';
    return reply(exists ? 409 : 500, { message: exists ? 'Email already exists' : 'Failed to create account' });
  }
}
