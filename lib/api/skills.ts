import { request } from "./client"
import type { CreateSkillInput, Skill } from "../types/sadhana"

export async function getSkills() {
  const { skills } = await request<{ skills: Skill[] }>("/skills")
  return skills
}

export async function createSkill(input: CreateSkillInput) {
  const { skill } = await request<{ skill: Skill }>("/skills", {
    method: "POST",
    body: JSON.stringify(input),
  })
  return skill
}
