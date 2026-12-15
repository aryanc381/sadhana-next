import { isText, reply, withAuth } from '@/lib/server/http';
import { createTask, serializeDailyTicket } from '@/lib/server/services/daily-tickets.service';

export const POST = withAuth<{ ticketId: string }>(async ({ customerId, params, body }) => {
  const { skill_id, task_name, task_description } = body;
  if (!isText(skill_id) || !isText(task_name)) return reply(400, { message: 'skill_id and task_name are required' });
  if (task_description != null && typeof task_description !== 'string') {
    return reply(400, { message: 'task_description must be a string' });
  }
  try {
    const ticket = await createTask(customerId, params.ticketId, skill_id, task_name, task_description);
    if (!ticket) return reply(404, { message: 'Ticket or skill not found' });
    return reply(201, { ticket: serializeDailyTicket(ticket) });
  } catch {
    return reply(500, { message: 'Failed to create task' });
  }
});
