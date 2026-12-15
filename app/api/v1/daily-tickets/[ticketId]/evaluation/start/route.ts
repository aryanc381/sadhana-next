import { reply, withAuth } from '@/lib/server/http';
import { startEvaluation } from '@/lib/server/services/daily-evaluation.service';

export const POST = withAuth<{ ticketId: string }>(async ({ customerId, params }) => {
  try {
    const evaluation = await startEvaluation(customerId, params.ticketId);
    if (evaluation === 'finished') return reply(409, { message: 'Evaluation already finished' });
    return reply(evaluation ? 200 : 404, evaluation ? { evaluation } : { message: 'Daily ticket not found' });
  } catch {
    return reply(500, { message: 'Failed to start evaluation' });
  }
});
