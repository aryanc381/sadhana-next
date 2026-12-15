import { isText, reply, withAuth } from '@/lib/server/http';
import { serializeDailyTicket, updateTaskSkill } from '@/lib/server/services/daily-tickets.service';

export const PATCH = withAuth<{ ticketId: string; taskId: string }>(async ({ customerId, params, body }) => {
  const { skill_id } = body;
  if (!isText(skill_id)) return reply(400, { message: 'skill_id is required' });
  try {
    const ticket = await updateTaskSkill(customerId, params.ticketId, params.taskId, skill_id);
    if (!ticket) return reply(404, { message: 'Ticket, task, or skill not found' });
    return reply(200, { ticket: serializeDailyTicket(ticket) });
  } catch {
    return reply(500, { message: 'Failed to update task skill' });
  }
});
