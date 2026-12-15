import { request } from "./client"
import type {
  CreateWeeklyGoalInput,
  WeeklyGoal,
} from "../types/sadhana"

export async function getWeeklyGoals() {
  const { goals } = await request<{ goals: WeeklyGoal[] }>("/weekly-goals")
  return goals
}

export async function createWeeklyGoal(input: CreateWeeklyGoalInput) {
  const { weekly_goal } = await request<{ weekly_goal: WeeklyGoal }>(
    "/weekly-goals",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  )

  return weekly_goal
}

export async function assignSkillToGoal(
  weeklyGoalId: string,
  skillId: string,
) {
  const { weekly_goal } = await request<{ weekly_goal: WeeklyGoal }>(
    `/weekly-goals/${weeklyGoalId}/skills`,
    {
      method: "PATCH",
      body: JSON.stringify({ skill_id: skillId }),
    },
  )

  return weekly_goal
}
