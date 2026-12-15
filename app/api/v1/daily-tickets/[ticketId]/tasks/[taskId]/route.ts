import { isText, reply, withAuth } from '@/lib/server/http';
import { deleteTask, serializeDailyTicket, updateTask } from '@/lib/server/services/daily-tickets.service';

type P = { ticketId: string; taskId: string };

// Update a task's name and description.
export const PATCH = withAuth<P>(async ({ customerId, params, body }) => {
  const { task_name, task_description = '' } = body;
  if (!isText(task_name) || typeof task_description !== 'string') {
    return reply(400, { message: 'task_name and task_description are required' });
  }
  try {
    const ticket = await updateTask(customerId, params.ticketId, params.taskId, task_name, task_description);
    if (!ticket) return reply(404, { message: 'Ticket or task not found' });
    return reply(200, { ticket: serializeDailyTicket(ticket) });
  } catch {
    return reply(500, { message: 'Failed to update task' });
  }
});

export const DELETE = withAuth<P>(async ({ customerId, params }) => {
  try {
    const ticket = await deleteTask(customerId, params.ticketId, params.taskId);
    if (!ticket) return reply(404, { message: 'Ticket or task not found' });
    return reply(200, { ticket: serializeDailyTicket(ticket) });
  } catch {
    return reply(500, { message: 'Failed to delete task' });
  }
});
