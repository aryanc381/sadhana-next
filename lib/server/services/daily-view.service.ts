import { db } from '../db';
import { getTicket } from './daily-tickets.service';

type Loop = { mistakes?: string; improvements?: string }[];

const withTasks = { orderBy: { created_at: 'asc' as const } };

// Load today's ticket and the previous day's evaluation loop.
export const getDailyView = async (customerId: string, date: string) => {
  const today = new Date(date);
  const tomorrow = new Date(today);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);

  const [todayTicket, previousTicket] = await Promise.all([
    db.dailyTicket.findFirst({
      where: { customer_id: customerId, date: { gte: today, lt: tomorrow } },
      include: { evaluation: true, tasks: withTasks },
    }),
    db.dailyTicket.findFirst({
      where: { customer_id: customerId, date: { gte: yesterday, lt: today } },
      include: { evaluation: true },
    }),
  ]);

  const loop = (previousTicket?.evaluation?.eval_loop ?? []) as Loop;
  const todayLoop = ((todayTicket?.evaluation?.eval_loop ?? []) as Loop)[0];

  return {
    date,
    previous_day: {
      mistakes: loop.map((item) => item.mistakes).filter(Boolean),
      improvements: loop.map((item) => item.improvements).filter(Boolean),
    },
    today: {
      ticket: todayTicket,
      review: { mistakes: todayLoop?.mistakes ?? '', improvements: todayLoop?.improvements ?? '' },
    },
  };
};

// Save today's mistakes and improvements on the ticket evaluation.
export const updateDailyReview = async (customerId: string, ticketId: string, mistakes: string, improvements: string) => {
  const ticket = await getTicket(customerId, ticketId);
  if (!ticket) return null;

  const eval_loop = [{ mistakes, improvements }];
  if (ticket.evaluation_id) {
    await db.dailyEvaluation.update({ where: { id: ticket.evaluation_id }, data: { eval_loop } });
  } else {
    await db.dailyEvaluation.create({
      data: { customer_id: customerId, metrics: { overall: {}, skill: [] }, eval_loop, ticket: { connect: { id: ticket.id } } },
    });
  }
  return { mistakes, improvements };
};
