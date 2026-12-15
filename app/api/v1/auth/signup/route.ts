import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/server/db';
import { setAuthCookie } from '@/lib/server/auth';
import { isText, reply } from '@/lib/server/http';
import { signup } from '@/lib/server/services/auth.service';

export async function POST(req: NextRequest) {
  const { name, email, phone_number, password } = await req.json().catch(() => ({}));
  if (![name, email, phone_number, password].every(isText)) {
    return reply(400, { message: 'name, email, phone_number and password are required' });
  }
  if (password.length < 8 || password.length > 72) {
    return reply(400, { message: 'password must be 8 to 72 characters' });
  }
  try {
    await connectDB();
    const result = await signup({ name, email, phone_number, password });
    const res = reply(201, { customer: result.customer });
    setAuthCookie(res, result.token);
    return res;
  } catch (error) {
    const duplicateKey = (error as { code?: number }).code === 11000;
    const exists = duplicateKey || (error instanceof Error && error.message === 'CUSTOMER_EXISTS');
    return reply(exists ? 409 : 500, { message: exists ? 'Email already exists' : 'Failed to create account' });
  }
}
