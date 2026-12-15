import { reply, withAuth } from "@/lib/server/http"
import { finishEvaluation } from "@/lib/server/services/daily-evaluation.service"
import { serializeDailyTicket } from "@/lib/server/services/daily-tickets.service"

export const POST = withAuth<{ ticketId: string }>(async ({ customerId, params }) => {
  try {
    const result = await finishEvaluation(customerId, params.ticketId)
    if (result === "finished") return reply(409, { message: "Evaluation already finished" })
    return reply(
      result ? 200 : 404,
      result
        ? { ticket: serializeDailyTicket(result.ticket), evaluation: result.evaluation }
        : { message: "Daily ticket not found" },
    )
  } catch {
    return reply(500, { message: "Failed to finish evaluation" })
  }
})
