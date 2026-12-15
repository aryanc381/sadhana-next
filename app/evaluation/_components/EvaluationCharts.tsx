"use client"

import { format, parseISO } from "date-fns"
import { Area, AreaChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts"
import type { EvaluationHistory } from "@/lib/types/sadhana"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"

const chartConfig = {
  score: { label: "Score (%)", color: "#16a34a" },
} satisfies ChartConfig

const formatDay = (value: string) => format(parseISO(value.slice(0, 10)), "MMM d")

export function EvaluationCharts({ history, skillId = "all" }: { history: EvaluationHistory[]; skillId?: string }) {
  const data = history.map((item) => {
    const metric = skillId === "all" ? item.metrics?.overall : item.metrics?.skill.find((skill) => skill.skillId === skillId)
    return { date: item.date, score: metric ? Math.round(metric.score * 100) : 0 }
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>{skillId === "all" ? "Overall progress" : "Skill progress"}</CardTitle>
        <CardDescription>Daily score. A day counts as a success above 80%.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[280px] w-full">
          <AreaChart data={data} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="fillScore" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-score)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-score)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={formatDay} />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 50, 100]}
              width={40}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}%`}
            />
            <ReferenceLine y={80} stroke="var(--muted-foreground)" strokeDasharray="4 4" strokeOpacity={0.6} />
            <ChartTooltip cursor={{ strokeDasharray: "3 3" }} content={<ChartTooltipContent labelFormatter={(value) => formatDay(String(value))} indicator="dot" />} />
            <Area
              dataKey="score"
              type="monotone"
              stroke="var(--color-score)"
              fill="url(#fillScore)"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "var(--color-score)", strokeWidth: 0 }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
