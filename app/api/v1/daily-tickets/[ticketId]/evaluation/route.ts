import { reply, withAuth } from '@/lib/server/http';
import { getEvaluation } from '@/lib/server/services/daily-evaluation.service';
import { updateDailyReview } from '@/lib/server/services/daily-view.service';

type P = { ticketId: string };

export const GET = withAuth<P>(async ({ customerId, params }) => {
  try {
    const evaluation = await getEvaluation(customerId, params.ticketId);
    return reply(evaluation ? 200 : 404, evaluation ? { evaluation } : { message: 'Evaluation not found' });
  } catch {
    return reply(500, { message: 'Failed to load evaluation' });
  }
});

// Save today's mistakes and improvements.
export const PATCH = withAuth<P>(async ({ customerId, params, body }) => {
  const { mistakes, improvements } = body;
  if (typeof mistakes !== 'string' || typeof improvements !== 'string') {
    return reply(400, { message: 'mistakes and improvements are required' });
  }
  try {
    const review = await updateDailyReview(customerId, params.ticketId, mistakes, improvements);
    if (!review) return reply(404, { message: 'Daily ticket not found' });
    return reply(200, { review });
  } catch {
    return reply(500, { message: 'Failed to update daily review' });
  }
});
