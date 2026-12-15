import { reply, withAuth } from '@/lib/server/http';
import { getDailyTickets, serializeDailyTicket } from '@/lib/server/services/daily-tickets.service';

export const GET = withAuth<{ weeklyGoalId: string }>(async ({ customerId, params }) => {
  try {
    const tickets = await getDailyTickets(customerId, params.weeklyGoalId);
    if (!tickets) return reply(404, { message: 'Weekly goal not found' });
    return reply(200, { tickets: tickets.map(serializeDailyTicket) });
  } catch {
    return reply(500, { message: 'Failed to get daily tickets' });
  }
});
