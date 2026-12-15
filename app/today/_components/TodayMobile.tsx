"use client"

import * as React from "react"
import { format } from "date-fns"
import { LogOut, Plus, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { logout } from "@/lib/api/auth"
import { createTask, deleteTask, updateTaskStatus } from "@/lib/api/daily-tickets"
import { getDailyView } from "@/lib/api/daily-view"
import { getSkills } from "@/lib/api/skills"
import type { DailyTask, DailyTicket, Skill, TaskStatus } from "@/lib/types/sadhana"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"

const nextStatus: Record<TaskStatus, TaskStatus> = {
  pending: "completed",
  completed: "missed",
  missed: "pending",
}

const statusColors: Record<TaskStatus, string> = {
  pending: "bg-orange-50 text-orange-700 hover:bg-orange-50 dark:bg-orange-950 dark:text-orange-300",
  completed: "bg-green-50 text-green-700 hover:bg-green-50 dark:bg-green-950 dark:text-green-300",
  missed: "bg-red-50 text-red-700 hover:bg-red-50 dark:bg-red-950 dark:text-red-300",
}

const statusOrder: Record<TaskStatus, number> = { pending: 0, missed: 1, completed: 2 }

function errorToast(title: string, error: unknown) {
  toast.add({ title, description: error instanceof Error ? error.message : "Try again", type: "error" })
}

// Mobile-first view: today's date, today's tasks, nothing else.
export function TodayMobile() {
  const router = useRouter()
  const [ticket, setTicket] = React.useState<DailyTicket | null>(null)
  const [skills, setSkills] = React.useState<Skill[]>([])
  const [loading, setLoading] = React.useState(true)
  const [adding, setAdding] = React.useState(false)
  const [selected, setSelected] = React.useState<DailyTask | null>(null)
  const today = React.useMemo(() => new Date(), [])
  const date = format(today, "yyyy-MM-dd")

  React.useEffect(() => {
    Promise.all([getDailyView(date).catch(() => null), getSkills()])
      .then(([view, nextSkills]) => {
        setTicket(view?.today.ticket ?? null)
        setSkills(nextSkills)
      })
      .catch((error) => errorToast("Could not load today", error))
      .finally(() => setLoading(false))
  }, [date])

  async function changeStatus(task: DailyTask) {
    if (!ticket) return
    try {
      setTicket(await updateTaskStatus(ticket.id, task.id, nextStatus[task.status]))
    } catch (error) {
      errorToast("Could not update status", error)
    }
  }

  async function addTask(taskName: string, skillId: string) {
    if (!ticket) return
    try {
      setTicket(await createTask(ticket.id, { task_name: taskName, task_description: "", skill_id: skillId }))
      setAdding(false)
      toast.add({ title: "Task created", type: "success" })
    } catch (error) {
      errorToast("Could not create task", error)
    }
  }

  async function removeTask(task: DailyTask) {
    if (!ticket) return
    try {
      setTicket(await deleteTask(ticket.id, task.id))
      setSelected(null)
      toast.add({ title: "Task deleted", type: "success" })
    } catch (error) {
      errorToast("Could not delete task", error)
    }
  }

  async function signOut() {
    await logout().catch(() => undefined)
    router.replace("/")
  }

  const tasks = [...(ticket?.tasks ?? [])].sort((a, b) => statusOrder[a.status] - statusOrder[b.status])
  const skillName = (id: string) => skills.find((skill) => skill.id === id)?.name ?? "Unknown"

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-28 pt-6">
      <header className="mb-6 flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{format(today, "EEEE")}</p>
          <h1 className="font-[family-name:var(--font-aldrich)] text-3xl">{format(today, "d MMMM yyyy")}</h1>
        </div>
        <Button variant="ghost" size="icon" aria-label="Log out" onClick={signOut}><LogOut /></Button>
      </header>

      {loading ? (
        <div className="grid gap-3"><Skeleton className="h-20 w-full" /><Skeleton className="h-20 w-full" /></div>
      ) : !ticket ? (
        <p className="text-sm text-muted-foreground">No plan for today. Create a weekly goal covering today to add tasks.</p>
      ) : tasks.length === 0 ? (
        <p className="text-sm text-muted-foreground">No tasks today. Tap + to add one.</p>
      ) : (
        <ul className="grid gap-3">
          {tasks.map((task) => (
            <li key={task.id}>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setSelected(task)}
                onKeyDown={(event) => { if (event.key === "Enter") setSelected(task) }}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border bg-card p-4 text-card-foreground active:scale-[0.99]"
              >
                <div className="min-w-0">
                  <p className={`truncate font-medium ${task.status === "completed" ? "line-through opacity-60" : ""}`}>{task.task_name}</p>
                  <Badge variant="secondary" className="mt-2">{skillName(task.skill_id)}</Badge>
                </div>
                <button
                  type="button"
                  aria-label={`Status ${task.status}, tap to change`}
                  onClick={(event) => { event.stopPropagation(); void changeStatus(task) }}
                  className="shrink-0 cursor-pointer"
                >
                  <Badge className={`pointer-events-none ${statusColors[task.status]}`}>{task.status}</Badge>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {ticket && (
        <Button
          size="icon-lg"
          aria-label="Add task"
          onClick={() => setAdding(true)}
          className="fixed bottom-6 right-6 size-14 rounded-full shadow-lg"
        >
          <Plus />
        </Button>
      )}

      <AddTaskSheet open={adding} skills={skills} onOpenChange={setAdding} onAdd={addTask} />

      <Sheet open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null) }}>
        <SheetContent side="bottom" className="rounded-t-2xl p-4 pb-8">
          <SheetHeader className="p-0">
            <SheetTitle>{selected?.task_name}</SheetTitle>
            <SheetDescription>{selected ? skillName(selected.skill_id) : ""}</SheetDescription>
          </SheetHeader>
          {selected?.task_description && <p className="whitespace-pre-wrap text-sm">{selected.task_description}</p>}
          <Button variant="destructive" onClick={() => selected && removeTask(selected)}><Trash2 /> Delete task</Button>
        </SheetContent>
      </Sheet>
    </main>
  )
}

function AddTaskSheet({ open, skills, onOpenChange, onAdd }: {
  open: boolean
  skills: Skill[]
  onOpenChange: (open: boolean) => void
  onAdd: (taskName: string, skillId: string) => Promise<void>
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl p-4 pb-8">
        <SheetHeader className="p-0">
          <SheetTitle>New task</SheetTitle>
          <SheetDescription>Add a task for today and assign a skill.</SheetDescription>
        </SheetHeader>
        <AddTaskForm skills={skills} onAdd={onAdd} />
      </SheetContent>
    </Sheet>
  )
}

// Mounted only while the sheet is open, so state resets on every open.
function AddTaskForm({ skills, onAdd }: { skills: Skill[]; onAdd: (taskName: string, skillId: string) => Promise<void> }) {
  const [name, setName] = React.useState("")
  const [skillId, setSkillId] = React.useState(skills[0]?.id ?? "")
  const [saving, setSaving] = React.useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!name.trim() || !skillId) return
    setSaving(true)
    await onAdd(name.trim(), skillId)
    setSaving(false)
  }

  return (
    <form className="grid gap-3" onSubmit={submit}>
      <Input autoFocus placeholder="Task name" value={name} onChange={(event) => setName(event.target.value)} className="h-11 text-base" />
      {skills.length ? (
        <select
          value={skillId}
          onChange={(event) => setSkillId(event.target.value)}
          aria-label="Skill"
          className="h-11 rounded-lg border bg-background px-3 text-base"
        >
          {skills.map((skill) => <option key={skill.id} value={skill.id}>{skill.name}</option>)}
        </select>
      ) : (
        <p className="text-sm text-muted-foreground">Create a skill on the dashboard first.</p>
      )}
      <Button type="submit" size="lg" disabled={saving || !name.trim() || !skillId}>{saving ? "Adding..." : "Add task"}</Button>
    </form>
  )
}
