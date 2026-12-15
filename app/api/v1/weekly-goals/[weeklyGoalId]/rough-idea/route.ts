import { reply, withAuth } from '@/lib/server/http';
import { updateRoughIdea } from '@/lib/server/services/weekly-goals.service';

export const PATCH = withAuth<{ weeklyGoalId: string }>(async ({ customerId, params, body }) => {
  const { rough_idea } = body;
  if (typeof rough_idea !== 'string') return reply(400, { message: 'rough_idea is required' });
  try {
    const weekly_goal = await updateRoughIdea(customerId, params.weeklyGoalId, rough_idea);
    if (!weekly_goal) return reply(404, { message: 'Weekly goal not found' });
    return reply(200, { weekly_goal });
  } catch {
    return reply(500, { message: 'Failed to update rough idea' });
  }
});
