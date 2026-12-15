import { reply, withAuth } from '@/lib/server/http';
import { getEvaluationHistory } from '@/lib/server/services/daily-evaluation.service';

export const GET = withAuth<{ ticketId: string }>(async ({ customerId, params }) => {
  try {
    const history = await getEvaluationHistory(customerId, params.ticketId);
    return reply(history ? 200 : 404, history ? { history } : { message: 'Daily ticket not found' });
  } catch {
    return reply(500, { message: 'Failed to load evaluation history' });
  }
});
