-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "customers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "last_login_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skills" (
    "id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "weekly_goals" (
    "id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "rough_idea" TEXT,
    "week_number" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "standup" JSONB,
    "metrics" JSONB,

    CONSTRAINT "weekly_goals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_tickets" (
    "id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "week_id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "evaluation_id" TEXT,

    CONSTRAINT "daily_tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tasks" (
    "id" TEXT NOT NULL,
    "ticket_id" TEXT NOT NULL,
    "skill_id" TEXT NOT NULL,
    "task_name" TEXT NOT NULL,
    "task_description" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_evaluations" (
    "id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "metrics" JSONB NOT NULL,
    "eval_loop" JSONB NOT NULL DEFAULT '[]',
    "status" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "daily_evaluations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_SkillToWeeklyGoal" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_SkillToWeeklyGoal_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "customers_email_key" ON "customers"("email");

-- CreateIndex
CREATE UNIQUE INDEX "skills_customer_id_name_key" ON "skills"("customer_id", "name");

-- CreateIndex
CREATE INDEX "weekly_goals_customer_id_idx" ON "weekly_goals"("customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "daily_tickets_evaluation_id_key" ON "daily_tickets"("evaluation_id");

-- CreateIndex
CREATE INDEX "daily_tickets_customer_id_date_idx" ON "daily_tickets"("customer_id", "date");

-- CreateIndex
CREATE INDEX "daily_tickets_week_id_idx" ON "daily_tickets"("week_id");

-- CreateIndex
CREATE INDEX "tasks_ticket_id_idx" ON "tasks"("ticket_id");

-- CreateIndex
CREATE INDEX "_SkillToWeeklyGoal_B_index" ON "_SkillToWeeklyGoal"("B");

-- AddForeignKey
ALTER TABLE "skills" ADD CONSTRAINT "skills_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weekly_goals" ADD CONSTRAINT "weekly_goals_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_tickets" ADD CONSTRAINT "daily_tickets_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_tickets" ADD CONSTRAINT "daily_tickets_week_id_fkey" FOREIGN KEY ("week_id") REFERENCES "weekly_goals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_tickets" ADD CONSTRAINT "daily_tickets_evaluation_id_fkey" FOREIGN KEY ("evaluation_id") REFERENCES "daily_evaluations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "daily_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_evaluations" ADD CONSTRAINT "daily_evaluations_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SkillToWeeklyGoal" ADD CONSTRAINT "_SkillToWeeklyGoal_A_fkey" FOREIGN KEY ("A") REFERENCES "skills"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SkillToWeeklyGoal" ADD CONSTRAINT "_SkillToWeeklyGoal_B_fkey" FOREIGN KEY ("B") REFERENCES "weekly_goals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

