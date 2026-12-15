import { reply, withAuth } from '@/lib/server/http';
import { serializeDailyTicket } from '@/lib/server/services/daily-tickets.service';
import { getDailyView } from '@/lib/server/services/daily-view.service';

export const GET = withAuth(async ({ req, customerId }) => {
  const date = req.nextUrl.searchParams.get('date') ?? '';
  if (!date || Number.isNaN(new Date(date).getTime())) return reply(400, { message: 'A valid date is required' });
  try {
    const view = await getDailyView(customerId, date);
    if (!view.today.ticket) return reply(404, { message: 'Daily ticket not found' });
    return reply(200, { ...view, today: { ...view.today, ticket: serializeDailyTicket(view.today.ticket) } });
  } catch {
    return reply(500, { message: 'Failed to load daily view' });
  }
});
