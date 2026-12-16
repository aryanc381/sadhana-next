import type { Prisma } from "../../generated/prisma/client"
import { db } from "../db"

export const taskOrder = { orderBy: { created_at: "asc" } } as const
const withTasks = { tasks: taskOrder }

type TicketWithTasks = Prisma.DailyTicketGetPayload<{ include: { tasks: true } }>

// Load a ticket (with tasks) owned by the customer.
export const getTicket = (customerId: string, ticketId: string) =>
  db.dailyTicket.findFirst({ where: { id: ticketId, customer_id: customerId }, include: withTasks })

export const serializeDailyTicket = (ticket: TicketWithTasks) => ({
  id: ticket.id,
  date: ticket.date,
  status: ticket.status,
  tasks: ticket.tasks.map((task) => ({
    id: task.id,
    task_name: task.task_name,
    task_description: task.task_description,
    skill_id: task.skill_id,
    status: task.status,
  })),
})

// Returns null if the weekly goal is not found.
export const getDailyTickets = async (customerId: string, weeklyGoalId: string) => {
  const goal = await db.weeklyGoal.findFirst({ where: { id: weeklyGoalId, customer_id: customerId } })
  if (!goal) return null
  return db.dailyTicket.findMany({
    where: { customer_id: customerId, week_id: goal.id },
    orderBy: { date: "asc" },
    include: withTasks,
  })
}

export const createTask = async (
  customerId: string,
  ticketId: string,
  skillId: string,
  task_name: string,
  task_description?: string,
) => {
  const [ticket, skill] = await Promise.all([
    getTicket(customerId, ticketId),
    db.skill.findFirst({ where: { id: skillId, customer_id: customerId } }),
  ])
  if (!ticket || !skill) return null
  await db.task.create({
    data: { ticket_id: ticket.id, skill_id: skill.id, task_name, task_description: task_description ?? "" },
  })
  return getTicket(customerId, ticketId)
}

// Shared flow: find an owned ticket + task, apply an update, return the fresh ticket.
const changeTask = async (
  customerId: string,
  ticketId: string,
  taskId: string,
  data: Prisma.TaskUpdateInput | Prisma.TaskUncheckedUpdateInput,
) => {
  const ticket = await getTicket(customerId, ticketId)
  if (!ticket?.tasks.some((task) => task.id === taskId)) return null
  await db.task.update({ where: { id: taskId }, data })
  return getTicket(customerId, ticketId)
}

export const updateTask = (
  customerId: string,
  ticketId: string,
  taskId: string,
  task_name: string,
  task_description: string,
) => changeTask(customerId, ticketId, taskId, { task_name, task_description })

export const updateTaskStatus = (customerId: string, ticketId: string, taskId: string, status: string) =>
  changeTask(customerId, ticketId, taskId, {
    status,
    completed_at: status === "completed" ? new Date() : null,
  })

export const updateTaskSkill = async (
  customerId: string,
  ticketId: string,
  taskId: string,
  skillId: string,
) => {
  const skill = await db.skill.findFirst({ where: { id: skillId, customer_id: customerId } })
  if (!skill) return null
  return changeTask(customerId, ticketId, taskId, { skill_id: skill.id })
}

export const deleteTask = async (customerId: string, ticketId: string, taskId: string) => {
  const ticket = await getTicket(customerId, ticketId)
  if (!ticket?.tasks.some((task) => task.id === taskId)) return null
  await db.task.delete({ where: { id: taskId } })
  return getTicket(customerId, ticketId)
}
