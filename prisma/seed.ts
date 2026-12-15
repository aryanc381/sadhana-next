import "dotenv/config"
import bcrypt from "bcryptjs"
import { db } from "../lib/server/db"

const DEMO_EMAIL = "demo@sadhana.dev"
const DEMO_PASSWORD = "demo12345"

const skillData = [
  { name: "Coding", description: "Ship code and learn new tools" },
  { name: "Fitness", description: "Train and stay healthy" },
  { name: "Reading", description: "Books and long-form articles" },
  { name: "Writing", description: "Journal, essays and notes" },
]

const taskNames: Record<string, string[]> = {
  Coding: ["Solve 2 LeetCode problems", "Build one feature", "Review a pull request", "Read the Next.js docs", "Refactor one module"],
  Fitness: ["30 min run", "Strength workout", "Stretch for 15 min", "10k steps", "Mobility routine"],
  Reading: ["Read 20 pages", "Summarize a chapter", "Read one article", "Take notes on a book"],
  Writing: ["Write a journal entry", "Draft a blog post", "Edit yesterday's draft", "Write 300 words"],
}

const mistakes = [
  "Started late and skipped the morning block.\nGot distracted by my phone.",
  "Underestimated how long the feature would take.",
  "Skipped stretching after the workout.",
  "Did not review the plan before starting.",
]
const improvements = [
  "Plan the top 3 tasks the night before.\nPhone in another room while working.",
  "Break big tasks into 30 minute chunks.",
  "Set an alarm for the workout.",
  "Do a 5 minute review at the start of the day.",
]

// Small deterministic random so the seed looks the same every run.
let seed = 42
const random = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)

const DAY = 86400000
const today = new Date(new Date().toISOString().slice(0, 10))
const addDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY)

const metrics = (tasks: { skill_id: string; status: string }[]) => {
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

const evaluationData = (tasks: { skill_id: string; status: string }[]) => ({
  overall: metrics(tasks),
  skill: [...new Set(tasks.map((task) => task.skill_id))].map((skillId) => ({
    skillId,
    ...metrics(tasks.filter((task) => task.skill_id === skillId)),
  })),
})

async function main() {
  // Remove any previous demo data (explicit order because tasks reference skills).
  const old = { customer: { email: DEMO_EMAIL } }
  await db.task.deleteMany({ where: { ticket: old } })
  await db.dailyTicket.deleteMany({ where: old })
  await db.dailyEvaluation.deleteMany({ where: old })
  await db.weeklyGoal.deleteMany({ where: old })
  await db.skill.deleteMany({ where: old })
  await db.customer.deleteMany({ where: { email: DEMO_EMAIL } })

  const customer = await db.customer.create({
    data: {
      name: "Demo User",
      email: DEMO_EMAIL,
      phone_number: "9999999999",
      password: await bcrypt.hash(DEMO_PASSWORD, 12),
    },
  })
  const skills = await Promise.all(
    skillData.map((skill) => db.skill.create({ data: { ...skill, customer_id: customer.id } })),
  )

  const goals = [
    { name: "Build the habit", from: -14, to: -8, status: "success", idea: "Show up every day, even for 10 minutes." },
    { name: "Ship the MVP", from: -7, to: -1, status: "success", idea: "Finish the core flows and fix the bugs." },
    { name: "Polish and launch", from: 0, to: 6, status: "ongoing", idea: "Tidy the UI, write docs and launch." },
    { name: "Next experiments", from: 7, to: 13, status: "pending", idea: "Try new ideas and measure growth." },
  ]

  for (const [index, goal] of goals.entries()) {
    const weeklyGoal = await db.weeklyGoal.create({
      data: {
        customer_id: customer.id,
        name: goal.name,
        description: `Week ${index + 1} focus`,
        rough_idea: goal.idea,
        start_date: addDays(today, goal.from),
        end_date: addDays(today, goal.to),
        week_number: index + 1,
        status: goal.status,
        skills: { connect: skills.map((skill) => ({ id: skill.id })) },
      },
    })

    for (let offset = goal.from; offset <= goal.to; offset++) {
      const isPast = offset < 0
      const isToday = offset === 0
      const isNear = offset > 0 && offset <= 2
      // Completion rate trends upward over time.
      const rate = Math.min(0.95, 0.55 + (offset + 14) * 0.015 + random() * 0.15)

      const tasks = (isPast || isToday || isNear ? skills : []).flatMap((skill) =>
        random() < 0.8
          ? [{
              skill,
              name: taskNames[skill.name][Math.floor(random() * taskNames[skill.name].length)],
            }]
          : [],
      ).map(({ skill, name }) => {
        const status = isPast ? (random() < rate ? "completed" : "missed")
          : isToday ? (random() < 0.5 ? "completed" : "pending")
          : "pending"
        return {
          skill_id: skill.id,
          task_name: name,
          task_description: "",
          status,
          completed_at: status === "completed" ? addDays(today, offset) : null,
        }
      })

      const evaluation = isPast
        ? {
            create: {
              customer: { connect: { id: customer.id } },
              metrics: evaluationData(tasks),
              eval_loop: [{
                mistakes: mistakes[Math.floor(random() * mistakes.length)],
                improvements: improvements[Math.floor(random() * improvements.length)],
              }],
              status: true,
            },
          }
        : undefined

      await db.dailyTicket.create({
        data: {
          customer: { connect: { id: customer.id } },
          week: { connect: { id: weeklyGoal.id } },
          date: addDays(today, offset),
          status: isPast ? "elapsed" : isToday ? "ongoing" : "pending",
          tasks: { create: tasks },
          evaluation,
        },
      })
    }
  }

  console.log(`Seeded demo account: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
