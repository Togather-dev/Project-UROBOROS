import { Navigate, useSearchParams } from "react-router-dom"

/**
 * The old Staging "Scheduler" merged into Events. Its links used
 * `?event=<id>&year=&month=`; they open the same event in `/events`.
 */
export default function ScheduleRedirect() {
  const [params] = useSearchParams()
  const next = new URLSearchParams()
  const year = Number(params.get("year"))
  const month = Number(params.get("month"))
  if (year && month >= 1 && month <= 12) {
    next.set("month", `${year}-${String(month).padStart(2, "0")}`)
  }
  const eventId = params.get("event")
  if (eventId) next.set("eventId", eventId)
  const query = next.toString()
  return <Navigate to={`/events${query ? `?${query}` : ""}`} replace />
}
