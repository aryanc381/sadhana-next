import { db } from "../db"
import { getTicket } from "./daily-tickets.service"

type Task = { skill_id: string; status: string }

function metrics(tasks: Task[]) {
  const completed = tasks.filter((task) => task.status === "completed").length
  const score = tasks.length ? completed / tasks.length : 0
  return {
    total_tasks: tasks.length,
    completed_tasks: completed,
    pending_tasks: tasks.length - completed,
    score,
    verdict: score > 0.8 ? "success" : "fail",
  }
}

// Overall metrics plus one entry per skill.
function evaluationData(tasks: Task[]) {
  const skillIds = [...new Set(tasks.map((task) => task.skill_id))]
  return {
    overall: metrics(tasks),
    skill: skillIds.map((skillId) => ({
      skillId,
      ...metrics(tasks.filter((task) => task.skill_id === skillId)),
    })),
  }
}

export async function getEvaluation(customerId: string, ticketId: string) {
  const ticket = await db.dailyTicket.findFirst({
    where: { id: ticketId, customer_id: customerId },
    include: { evaluation: true },
  })
  return ticket?.evaluation ?? null
}

// Calculate and save the current task metrics. Returns 'finished' if already closed.
export async function startEvaluation(customerId: string, ticketId: string) {
  const ticket = await getTicket(customerId, ticketId)
  if (!ticket) return null
  const metricsData = evaluationData(ticket.tasks)

  if (!ticket.evaluation_id) {
    return db.dailyEvaluation.create({
      data: {
        customer_id: customerId,
        metrics: metricsData,
        status: false,
        ticket: { connect: { id: ticket.id } },
      },
    })
  }
  const evaluation = await db.dailyEvaluation.findUnique({ where: { id: ticket.evaluation_id } })
  if (!evaluation) return null
  if (evaluation.status) return "finished"
  return db.dailyEvaluation.update({
    where: { id: evaluation.id },
    data: { metrics: metricsData, status: false },
  })
}

// Mark pending tasks missed and close the evaluation. Returns 'finished' if already closed.
export async function finishEvaluation(customerId: string, ticketId: string) {
  const ticket = await getTicket(customerId, ticketId)
  if (!ticket) return null
  const existing = ticket.evaluation_id
    ? await db.dailyEvaluation.findUnique({ where: { id: ticket.evaluation_id } })
    : null
  if (existing?.status) return "finished"

  await db.task.updateMany({ where: { ticket_id: ticket.id, status: "pending" }, data: { status: "missed" } })
  const tasks = ticket.tasks.map((task) => ({
    ...task,
    status: task.status === "pending" ? "missed" : task.status,
  }))
  const metricsData = evaluationData(tasks)

  const evaluation = existing
    ? await db.dailyEvaluation.update({
        where: { id: existing.id },
        data: { metrics: metricsData, status: true },
      })
    : await db.dailyEvaluation.create({
        data: {
          customer_id: customerId,
          metrics: metricsData,
          status: true,
          ticket: { connect: { id: ticket.id } },
        },
      })
  return { ticket: (await getTicket(customerId, ticketId))!, evaluation }
}

// Get the last three ticket evaluations of the same week for the progress charts.
export async function getEvaluationHistory(customerId: string, ticketId: string) {
  const ticket = await getTicket(customerId, ticketId)
  if (!ticket) return null
  const tickets = await db.dailyTicket.findMany({
    where: { customer_id: customerId, week_id: ticket.week_id, date: { lte: ticket.date } },
    orderBy: { date: "desc" },
    take: 3,
    include: { evaluation: true },
  })
  return tickets.reverse().map((item) => ({ date: item.date, metrics: item.evaluation?.metrics ?? null }))
}

// Get all completed evaluations with their ticket dates.
export async function getCompletedEvaluations(customerId: string) {
  const tickets = await db.dailyTicket.findMany({
    where: { customer_id: customerId, evaluation: { is: { status: true } } },
    orderBy: { date: "desc" },
    include: { evaluation: true },
  })
  return tickets.map((ticket) => ({ ticket_id: ticket.id, date: ticket.date, evaluation: ticket.evaluation }))
}

// Get daily overall metrics for a date range.
export async function getEvaluationProgress(customerId: string, from: string, to: string) {
  const start = new Date(from)
  const end = new Date(to)
  end.setUTCDate(end.getUTCDate() + 1)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) return null
  const tickets = await db.dailyTicket.findMany({
    where: { customer_id: customerId, date: { gte: start, lt: end } },
    orderBy: { date: "asc" },
    include: { tasks: true },
  })
  return tickets.map((ticket) => ({ date: ticket.date, ...metrics(ticket.tasks) }))
}
