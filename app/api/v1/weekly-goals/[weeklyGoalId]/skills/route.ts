import { isText, reply, withAuth } from '@/lib/server/http';
import { assignSkill } from '@/lib/server/services/weekly-goals.service';

export const PATCH = withAuth<{ weeklyGoalId: string }>(async ({ customerId, params, body }) => {
  const { skill_id } = body;
  if (!isText(skill_id)) return reply(400, { message: 'skill_id is required' });
  try {
    const weekly_goal = await assignSkill(customerId, params.weeklyGoalId, skill_id);
    if (!weekly_goal) return reply(404, { message: 'Weekly goal or skill not found' });
    return reply(200, { weekly_goal });
  } catch {
    return reply(500, { message: 'Failed to assign skill' });
  }
});
