import { reply, withAuth } from '@/lib/server/http';
import { getEvaluationProgress } from '@/lib/server/services/daily-evaluation.service';

export const GET = withAuth(async ({ req, customerId }) => {
  const from = req.nextUrl.searchParams.get('from') ?? '';
  const to = req.nextUrl.searchParams.get('to') ?? '';
  try {
    const progress = await getEvaluationProgress(customerId, from, to);
    if (!progress) return reply(400, { message: 'Valid from and to dates are required' });
    return reply(200, { progress });
  } catch {
    return reply(500, { message: 'Failed to load evaluation progress' });
  }
});
