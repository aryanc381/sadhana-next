import { NextResponse, type NextRequest } from 'next/server';
import { connectDB } from './db';
import { getCustomerId } from './auth';

// Same envelope as the old Express API: HTTP 200 with { status, payload }.
export const reply = (status: number, payload: unknown) => NextResponse.json({ status, payload });

// True for a non-empty string.
export const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';

type Args<P> = {
  req: NextRequest;
  customerId: string;
  params: P;
  body: Record<string, any>;
};

// Authenticate, connect to MongoDB and parse the JSON body before running a handler.
export function withAuth<P = Record<string, never>>(handler: (args: Args<P>) => Promise<NextResponse>) {
  return async (req: NextRequest, ctx: { params: Promise<P> }) => {
    const auth = getCustomerId(req);
    if ('error' in auth) return reply(401, { message: auth.error });
    try {
      await connectDB();
      const params = await ctx.params;
      const parsed = await req.json().catch(() => ({}));
      const body = parsed && typeof parsed === 'object' ? parsed : {};
      return await handler({ req, customerId: auth.customerId, params, body });
    } catch {
      return reply(500, { message: 'Internal server error' });
    }
  };
}
