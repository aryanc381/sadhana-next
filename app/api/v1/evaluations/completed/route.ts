import { reply, withAuth } from '@/lib/server/http';
import { getCompletedEvaluations } from '@/lib/server/services/daily-evaluation.service';

export const GET = withAuth(async ({ customerId }) => {
  try {
    return reply(200, { evaluations: await getCompletedEvaluations(customerId) });
  } catch {
    return reply(500, { message: 'Failed to load completed evaluations' });
  }
});
