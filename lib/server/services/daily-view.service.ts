import { isValidObjectId } from 'mongoose';
import { DailyEvaluation } from '../models/daily-evalutation.model';
import { DailyTicket } from '../models/daily-tickets.model';

// Load today's ticket and the previous day's evaluation loop.
export const getDailyView = async (customerId: string, date: string) => {
  const today = new Date(date);
  const tomorrow = new Date(today);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);

  const [todayTicket, previousTicket] = await Promise.all([
    DailyTicket.findOne({ customer_id: customerId, date: { $gte: today, $lt: tomorrow } }).populate('evaluation_id'),
    DailyTicket.findOne({ customer_id: customerId, date: { $gte: yesterday, $lt: today } }).populate('evaluation_id'),
  ]);

  const evaluation = previousTicket?.evaluation_id as { eval_loop?: Array<{ mistakes?: string; improvements?: string }> } | null;
  const loop = evaluation?.eval_loop ?? [];
  const todayEvaluation = todayTicket?.evaluation_id as { eval_loop?: Array<{ mistakes?: string; improvements?: string }> } | null;
  const todayLoop = todayEvaluation?.eval_loop?.[0];

  return {
    date,
    previous_day: {
      mistakes: loop.map((item) => item.mistakes).filter(Boolean),
      improvements: loop.map((item) => item.improvements).filter(Boolean),
    },
    today: {
      ticket: todayTicket,
      review: {
        mistakes: todayLoop?.mistakes ?? '',
        improvements: todayLoop?.improvements ?? '',
      },
    },
  };
};

// Save today's mistakes and improvements on the ticket evaluation.
export const updateDailyReview = async (
  customerId: string,
  ticketId: string,
  mistakes: string,
  improvements: string,
) => {
  if (!isValidObjectId(ticketId)) return null;
  const ticket = await DailyTicket.findOne({ _id: ticketId, customer_id: customerId });
  if (!ticket) return null;

  let evaluation = ticket.evaluation_id
    ? await DailyEvaluation.findOne({ _id: ticket.evaluation_id, customer_id: customerId })
    : null;
  if (!evaluation) {
    evaluation = await DailyEvaluation.create({
      customer_id: customerId,
      metrics: { overall: {} },
      eval_loop: [],
    });
    ticket.evaluation_id = evaluation._id;
  }

  evaluation.set('eval_loop', [{ mistakes, improvements }]);
  await evaluation.save();
  await ticket.save();
  return { mistakes, improvements };
};
