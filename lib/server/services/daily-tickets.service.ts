import { isValidObjectId } from 'mongoose';
import { DailyTicket } from '../models/daily-tickets.model';
import { Skill } from '../models/skills.model';

export const serializeDailyTicket = (ticket: any) => ({
  id: ticket._id.toString(),
  date: ticket.date,
  status: ticket.status,
  tasks: ticket.tasks.map((task: any) => ({
    id: task._id.toString(),
    task_name: task.task_name,
    task_description: task.task_description ?? '',
    skill_id: task.skill_id.toString(),
    status: task.status,
  })),
});

export const getDailyTickets = (customerId: string, weeklyGoalId: string) =>
  isValidObjectId(weeklyGoalId)
    ? DailyTicket.find({ customer_id: customerId, week_id: weeklyGoalId }).sort({ date: 1 })
    : null;

export const createTask = async (
  customerId: string,
  ticketId: string,
  skillId: string,
  task_name: string,
  task_description?: string,
) => {
  if (!isValidObjectId(ticketId) || !isValidObjectId(skillId)) return null;

  const [ticket, skill] = await Promise.all([
    DailyTicket.findOne({ _id: ticketId, customer_id: customerId }),
    Skill.findOne({ _id: skillId, customer_id: customerId }),
  ]);
  if (!ticket || !skill) return null;

  ticket.tasks.push({ skill_id: skill._id, task_name, task_description });
  return ticket.save();
};

export const updateTaskSkill = async (
  customerId: string,
  ticketId: string,
  taskId: string,
  skillId: string,
) => {
  if (!isValidObjectId(ticketId) || !isValidObjectId(taskId) || !isValidObjectId(skillId)) {
    return null;
  }

  const [ticket, skill] = await Promise.all([
    DailyTicket.findOne({ _id: ticketId, customer_id: customerId }),
    Skill.findOne({ _id: skillId, customer_id: customerId }),
  ]);
  const task = ticket?.tasks.id(taskId);
  if (!ticket || !skill || !task) return null;

  task.skill_id = skill._id;
  return ticket.save();
};

export const deleteTask = async (customerId: string, ticketId: string, taskId: string) => {
  if (!isValidObjectId(ticketId) || !isValidObjectId(taskId)) return null;

  const ticket = await DailyTicket.findOne({ _id: ticketId, customer_id: customerId });
  if (!ticket || !ticket.tasks.id(taskId)) return null;

  ticket.tasks.pull(taskId);
  return ticket.save();
};

export const updateTaskStatus = async (
  customerId: string,
  ticketId: string,
  taskId: string,
  status: 'pending' | 'completed' | 'missed',
) => {
  if (!isValidObjectId(ticketId) || !isValidObjectId(taskId)) return null;

  const ticket = await DailyTicket.findOne({ _id: ticketId, customer_id: customerId });
  const task = ticket?.tasks.id(taskId);
  if (!ticket || !task) return null;

  task.status = status;
  task.completed_at = status === 'completed' ? new Date() : null;
  return ticket.save();
};

// Update a task's name and description.
export const updateTask = async (
  customerId: string,
  ticketId: string,
  taskId: string,
  taskName: string,
  taskDescription: string,
) => {
  if (!isValidObjectId(ticketId) || !isValidObjectId(taskId) || !taskName) return null;

  const ticket = await DailyTicket.findOne({ _id: ticketId, customer_id: customerId });
  const task = ticket?.tasks.id(taskId);
  if (!ticket || !task) return null;

  task.task_name = taskName;
  task.task_description = taskDescription;
  return ticket.save();
};
