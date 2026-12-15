import { isText, reply, withAuth } from '@/lib/server/http';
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
  if (!isText(name) || !isText(start_date) || !isText(end_date)) {
    return reply(400, { message: 'name, start_date and end_date are required' });
  }
  if (description != null && typeof description !== 'string') return reply(400, { message: 'description must be a string' });
  if (skill_ids !== undefined && !(Array.isArray(skill_ids) && skill_ids.every(isText))) {
    return reply(400, { message: 'skill_ids must be an array of ids' });
  }
  const days = (new Date(end_date).getTime() - new Date(start_date).getTime()) / 86400000;
  if (!(days >= 0 && days <= 365)) return reply(400, { message: 'dates must be valid and at most 365 days apart' });
  try {
    return reply(201, await createWeeklyGoal({ customer_id: customerId, name, description, start_date, end_date, skill_ids }));
  } catch {
    return reply(400, { message: 'Invalid weekly goal data' });
  }
});
