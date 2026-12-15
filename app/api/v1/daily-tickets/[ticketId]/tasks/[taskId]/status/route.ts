import { reply, withAuth } from '@/lib/server/http';
import { serializeDailyTicket, updateTaskStatus } from '@/lib/server/services/daily-tickets.service';

export const PATCH = withAuth<{ ticketId: string; taskId: string }>(async ({ customerId, params, body }) => {
  const { status } = body;
  if (!['pending', 'completed', 'missed'].includes(status)) return reply(400, { message: 'Invalid task status' });
  try {
    const ticket = await updateTaskStatus(customerId, params.ticketId, params.taskId, status);
    if (!ticket) return reply(404, { message: 'Ticket or task not found' });
    return reply(200, { ticket: serializeDailyTicket(ticket) });
  } catch {
    return reply(500, { message: 'Failed to update task status' });
  }
});
