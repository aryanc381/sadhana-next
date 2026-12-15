import { reply, withAuth } from '@/lib/server/http';
import { createWeeklyGoal, getWeeklyGoals } from '@/lib/server/services/weekly-goals.service';

export const GET = withAuth(async ({ req, customerId }) => {
  try {
    const start_date = req.nextUrl.searchParams.get('start_date') ?? undefined;
    const end_date = req.nextUrl.searchParams.get('end_date') ?? undefined;
    const goals = await getWeeklyGoals(customerId, start_date, end_date);
    return reply(200, {
      goals: goals.map(({ _id, week_number, name, description, start_date, end_date, status }) => ({
        id: _id.toString(),
        week_number,
        name,
        description,
        start_date,
        end_date,
        status,
      })),
    });
  } catch {
    return reply(500, { message: 'Failed to get weekly goals' });
  }
});

// Create a weekly goal, assign its skills, and create one daily ticket per day.
export const POST = withAuth(async ({ customerId, body }) => {
  const { name, description, start_date, end_date, skill_ids } = body;
  if (!name || !start_date || !end_date) return reply(400, { message: 'name, start_date and end_date are required' });
  if (skill_ids !== undefined && !Array.isArray(skill_ids)) return reply(400, { message: 'skill_ids must be an array' });
  try {
    return reply(201, await createWeeklyGoal({ customer_id: customerId, name, description, start_date, end_date, skill_ids }));
  } catch {
    return reply(400, { message: 'Invalid weekly goal data' });
  }
});
