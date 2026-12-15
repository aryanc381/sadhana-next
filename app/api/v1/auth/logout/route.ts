import { clearAuthCookie } from '@/lib/server/auth';
import { reply } from '@/lib/server/http';

export async function POST() {
  const res = reply(200, { message: 'Logged out' });
  clearAuthCookie(res);
  return res;
}
