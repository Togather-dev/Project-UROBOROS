import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import { DashboardCard } from "@/features/dashboard/components/dashboard-card"
import type { DashboardSinceYesterday } from "@/features/dashboard/types/dashboard.types"
import { formatLondonTime } from "@/features/dashboard/utils/dashboard.utils"
import { cn } from "@/lib/utils"

type Counter = { key: string; icon: string; label: string; value: number }

interface SinceYesterdayCardProps {
  since: DashboardSinceYesterday
  /** When the figures were read, from `generated_at`. */
  generatedAt: string
  refreshing: boolean
  onRefresh: () => void
  className?: string
}

/** What came in during the last 24 hours: the reason to look again tomorrow. */
export function SinceYesterdayCard({
  since,
  generatedAt,
  refreshing,
  onRefresh,
  className,
}: SinceYesterdayCardProps) {
  const counters: Counter[] = [
    {
      key: "registrations",
      icon: "mingcute:calendar-2-line",
      label: "Registrations",
      value: since.registrations,
    },
    {
      key: "form-responses",
      icon: "mingcute:clipboard-line",
      label: "Form responses",
      value: since.form_responses,
    },
    ...(since.feedback === null
      ? []
      : [
          {
            key: "feedback",
            icon: "mingcute:chat-3-line",
            label: "Feedback & requests",
            value: since.feedback,
          },
        ]),
    {
      key: "group-joins",
      icon: "mingcute:group-line",
      label: "Joined your groups",
      value: since.group_joins,
    },
  ]
  const quiet = counters.every((counter) => counter.value === 0)

  return (
    <DashboardCard
      title="Since yesterday"
      icon="mingcute:history-line"
      subtitle={`Last 24 hours · updated ${formatLondonTime(generatedAt)}`}
      className={className}
      action={
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Refresh the dashboard"
          disabled={refreshing}
          onClick={onRefresh}
          className="size-11 text-primary"
        >
          <Icon
            icon="mingcute:refresh-2-line"
            className={cn("size-5", refreshing && "animate-spin")}
            aria-hidden
          />
        </Button>
      }
    >
      <ul className="flex flex-col divide-y divide-brand-outline">
        {counters.map((counter) => (
          <li
            key={counter.key}
            className="flex min-h-12 items-center gap-3 py-2 first:pt-0 last:pb-0"
          >
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-surface text-primary ring-1 ring-brand-outline"
              aria-hidden
            >
              <Icon icon={counter.icon} className="size-4" />
            </span>
            <span className="flex-1 text-base text-foreground">
              {counter.label}
            </span>
            {counter.value > 0 ? (
              <span className="inline-flex h-7 items-center rounded-full bg-emerald-50 px-2.5 text-base font-bold text-emerald-800 tabular-nums ring-1 ring-emerald-200">
                +{counter.value}
              </span>
            ) : (
              <span className="px-2.5 text-base font-semibold text-muted-foreground tabular-nums">
                0
              </span>
            )}
          </li>
        ))}
      </ul>
      {quiet && (
        <p className="rounded-xl bg-brand-surface px-3 py-2 text-sm text-foreground">
          A quiet day so far. New activity shows here as it comes in.
        </p>
      )}
    </DashboardCard>
  )
}
