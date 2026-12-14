import { useState } from "react"
import { format, parse } from "date-fns"

import { DashboardCard } from "@/features/dashboard/components/dashboard-card"
import {
  MonthColumns,
  MonthTable,
} from "@/features/dashboard/components/month-columns"
import type { DashboardMonth } from "@/features/dashboard/types/dashboard.types"
import {
  busiestMonth,
  showUpRate,
} from "@/features/dashboard/utils/dashboard.utils"

interface AttendanceChartCardProps {
  id?: string
  months: DashboardMonth[]
  className?: string
}

/** Registered vs present over six months, led by a one-line takeaway. */
export function AttendanceChartCard({
  id,
  months,
  className,
}: AttendanceChartCardProps) {
  const [view, setView] = useState<"chart" | "table">("chart")
  const busiest = busiestMonth(months)

  return (
    <DashboardCard
      id={id}
      title="Attendance by month"
      icon="mingcute:chart-bar-line"
      subtitle="Registered and present, last six months"
      className={className}
      action={
        <button
          type="button"
          onClick={() => setView(view === "chart" ? "table" : "chart")}
          className="inline-flex min-h-10 items-center rounded-full px-3 text-sm font-semibold text-primary underline-offset-4 outline-none hover:bg-brand-surface hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {view === "chart" ? "Show as table" : "Show as chart"}
        </button>
      }
    >
      <p className="rounded-2xl bg-brand-surface px-4 py-3 text-base text-foreground">
        {busiest ? (
          <Insight
            month={busiest.month}
            isCurrent={busiest.index === months.length - 1}
          />
        ) : (
          "No one has been marked present in the last six months."
        )}
      </p>

      {view === "chart" ? (
        <MonthColumns months={months} highlight={busiest?.index} />
      ) : (
        <MonthTable months={months} />
      )}
    </DashboardCard>
  )
}

/** "November was your busiest month: 105 of 111 registered came (95%)." */
function Insight({
  month,
  isCurrent,
}: {
  month: DashboardMonth
  isCurrent: boolean
}) {
  const name = format(parse(month.month, "yyyy-MM", new Date()), "MMMM")
  const rate = showUpRate(month.present, month.registered)
  const figures = (
    <strong className="font-bold text-primary">
      {month.present} of {month.registered}
    </strong>
  )

  return isCurrent ? (
    <>
      This month is your busiest so far: {figures} registered came
      {rate !== null && ` (${rate}%)`}.
    </>
  ) : (
    <>
      {name} was your busiest month: {figures} registered came
      {rate !== null && ` (${rate}%)`}.
    </>
  )
}
