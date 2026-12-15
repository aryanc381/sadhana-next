import { isValidObjectId } from 'mongoose';
import { DailyEvaluation } from '../models/daily-evalutation.model';
import { DailyTicket } from '../models/daily-tickets.model';

type Task = { skill_id: unknown; status: 'pending' | 'completed' | 'missed' };

function metrics(tasks: Task[]) {
  const completed = tasks.filter((task) => task.status === 'completed').length;
  const pending = tasks.filter((task) => task.status !== 'completed').length;
  const score = tasks.length ? completed / tasks.length : 0;
  return { total_tasks: tasks.length, completed_tasks: completed, pending_tasks: pending, score, verdict: score > 0.8 ? 'success' : 'fail' };
}

function skillMetrics(tasks: Task[]) {
  const groups = new Map<string, Task[]>();
  tasks.forEach((task) => {
    const key = String(task.skill_id);
    groups.set(key, [...(groups.get(key) ?? []), task]);
  });
  return [...groups.entries()].map(([skillId, skillTasks]) => ({ skillId, ...metrics(skillTasks) }));
}

function evaluationData(ticket: any) {
  return { overall: metrics(ticket.tasks), skill: skillMetrics(ticket.tasks) };
}

// Get the evaluation linked to a daily ticket.
// Get an evaluation for a customer-owned ticket.
export async function getEvaluation(customerId: string, ticketId: string) {
  if (!isValidObjectId(ticketId)) return null;
  const ticket = await DailyTicket.findOne({ _id: ticketId, customer_id: customerId }).populate('evaluation_id');
  return ticket?.evaluation_id ?? null;
}

// Calculate and save the current task metrics.
// Calculate and save metrics for a customer-owned ticket.
export async function startEvaluation(customerId: string, ticketId: string) {
  if (!isValidObjectId(ticketId)) return null;
  const ticket = await DailyTicket.findOne({ _id: ticketId, customer_id: customerId });
  if (!ticket) return null;
  const evaluation = ticket.evaluation_id ? await DailyEvaluation.findOne({ _id: ticket.evaluation_id, customer_id: customerId }) : await DailyEvaluation.create({ customer_id: customerId, metrics: evaluationData(ticket), eval_loop: [], status: false });
  if (!evaluation) return null;
  if (evaluation.status) return 'finished';
  evaluation.metrics = evaluationData(ticket) as any;
  evaluation.status = false;
  if (!ticket.evaluation_id) ticket.evaluation_id = evaluation._id;
  await evaluation.save();
  await ticket.save();
  return evaluation;
}

// Mark pending tasks missed and close the evaluation.
// Finish metrics for a customer-owned ticket.
export async function finishEvaluation(customerId: string, ticketId: string) {
  if (!isValidObjectId(ticketId)) return null;
  const ticket = await DailyTicket.findOne({ _id: ticketId, customer_id: customerId });
  if (!ticket) return null;
  const evaluation = ticket.evaluation_id ? await DailyEvaluation.findOne({ _id: ticket.evaluation_id, customer_id: customerId }) : null;
  if (evaluation?.status) return 'finished';
  ticket.tasks.forEach((task: Task) => { if (task.status === 'pending') task.status = 'missed'; });
  const finalEvaluation = evaluation ?? await DailyEvaluation.create({ customer_id: customerId, metrics: { overall: {}, skill: [] }, eval_loop: [], status: false });
  finalEvaluation.metrics = evaluationData(ticket) as any;
  finalEvaluation.status = true;
  ticket.evaluation_id = finalEvaluation._id;
  await finalEvaluation.save();
  await ticket.save();
  return { ticket, evaluation: finalEvaluation };
}

// Get the last three ticket evaluations for the progress charts.
// Get recent evaluations for a customer-owned ticket.
export async function getEvaluationHistory(customerId: string, ticketId: string) {
  if (!isValidObjectId(ticketId)) return null;
  const ticket = await DailyTicket.findOne({ _id: ticketId, customer_id: customerId });
  if (!ticket) return null;
  const tickets = await DailyTicket.find({ customer_id: customerId, week_id: ticket.week_id, date: { $lte: ticket.date } }).sort({ date: -1 }).limit(3).populate('evaluation_id');
  return tickets.reverse().map((item: any) => ({ date: item.date, metrics: item.evaluation_id?.metrics ?? null }));
}

// Get all completed evaluations with their ticket dates.
// Get completed evaluations owned by a customer.
export async function getCompletedEvaluations(customerId: string) {
  const tickets = await DailyTicket.find({ customer_id: customerId, evaluation_id: { $ne: null } })
    .sort({ date: -1 })
    .populate('evaluation_id');

  return tickets
    .filter((ticket: any) => ticket.evaluation_id?.status === true)
    .map((ticket: any) => ({
      ticket_id: ticket._id,
      date: ticket.date,
      evaluation: ticket.evaluation_id,
    }));
}

// Get daily overall metrics for a date range.
// Get evaluation progress for a customer and date range.
export async function getEvaluationProgress(customerId: string, from: string, to: string) {
  const start = new Date(from);
  const end = new Date(to);
  end.setUTCDate(end.getUTCDate() + 1);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) return null;
  const tickets = await DailyTicket.find({ customer_id: customerId, date: { $gte: start, $lt: end } })
    .sort({ date: 1 })
    .populate('evaluation_id');
  return tickets.map((ticket: any) => {
    return { date: ticket.date, ...metrics(ticket.tasks) };
  });
}
