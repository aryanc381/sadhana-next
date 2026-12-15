import { db } from "../db"

// Create a weekly goal, assign its skills, and create one ticket per day.
export const createWeeklyGoal = async (data: {
  customer_id: string
  name: string
  description?: string | null
  start_date: string
  end_date: string
  skill_ids?: string[]
}) => {
  const skill_ids = [...new Set(data.skill_ids ?? [])]
  const skills = await db.skill.findMany({ where: { customer_id: data.customer_id, id: { in: skill_ids } } })
  if (skills.length !== skill_ids.length) throw new Error("Invalid skill_ids")

  const week_number = (await db.weeklyGoal.count({ where: { customer_id: data.customer_id } })) + 1

  const tickets = []
  for (
    const date = new Date(data.start_date);
    date <= new Date(data.end_date);
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    tickets.push({ customer_id: data.customer_id, date: new Date(date) })
  }

  const weekly_goal = await db.weeklyGoal.create({
    data: {
      customer_id: data.customer_id,
      name: data.name,
      description: data.description,
      start_date: new Date(data.start_date),
      end_date: new Date(data.end_date),
      week_number,
      skills: { connect: skill_ids.map((id) => ({ id })) },
      daily_tickets: { createMany: { data: tickets } },
    },
  })
  return { weekly_goal, daily_tickets_created: tickets.length }
}

export const getWeeklyGoals = (customerId: string, start_date?: string, end_date?: string) =>
  db.weeklyGoal.findMany({
    where: {
      customer_id: customerId,
      ...(start_date && { start_date: new Date(start_date) }),
      ...(end_date && { end_date: new Date(end_date) }),
    },
    select: {
      id: true,
      week_number: true,
      name: true,
      description: true,
      start_date: true,
      end_date: true,
      status: true,
    },
    orderBy: { week_number: "asc" },
  })

export const assignSkill = async (customerId: string, weeklyGoalId: string, skillId: string) => {
  const [goal, skill] = await Promise.all([
    db.weeklyGoal.findFirst({ where: { id: weeklyGoalId, customer_id: customerId } }),
    db.skill.findFirst({ where: { id: skillId, customer_id: customerId } }),
  ])
  if (!goal || !skill) return null
  return db.weeklyGoal.update({ where: { id: goal.id }, data: { skills: { connect: { id: skill.id } } } })
}

export const updateRoughIdea = async (customerId: string, weeklyGoalId: string, rough_idea: string) => {
  const goal = await db.weeklyGoal.findFirst({ where: { id: weeklyGoalId, customer_id: customerId } })
  if (!goal) return null
  return db.weeklyGoal.update({ where: { id: goal.id }, data: { rough_idea } })
}
