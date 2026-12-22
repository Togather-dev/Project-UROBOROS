import type { ReactNode } from "react"
import { Icon } from "@iconify/react"

import { StatusPill } from "@/features/dashboard/components/status-pill"
import type { DashboardSummary } from "@/features/dashboard/types/dashboard.types"
import {
  attentionTotal,
  CLICKABLE_CARD,
  openSection,
  percentChange,
  readinessIssues,
  showUpRate,
  urgentTotal,
  type AttentionRow,
} from "@/features/dashboard/utils/dashboard.utils"
import { cn } from "@/lib/utils"

interface HeadlineTilesProps {
  summary: DashboardSummary
  rows: AttentionRow[]
  className?: string
}

/**
 * Four figures that overlap the hero's bottom edge. Each opens the section
 * that explains it and highlights it for a moment.
 */
export function HeadlineTiles({
  summary,
  rows,
  className,
}: HeadlineTilesProps) {
  const { week, pulse } = summary
  const active = week.filter((event) => !event.cancelled)
  const needCare = active.filter(
    (event) => readinessIssues(event).length > 0
  ).length
  const toDo = attentionTotal(rows)
  const urgent = urgentTotal(rows)
  const change = percentChange(pulse.present_30d, pulse.present_prev_30d)
  const rate = showUpRate(pulse.present_90d, pulse.registered_90d)

  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-2 md:gap-3 lg:grid-cols-4",
        className
      )}
      aria-label="This week at a glance"
    >
      <Tile
        icon="mingcute:calendar-2-line"
        label="Events this week"
        value={active.length}
        target="week"
        footnote={
          needCare > 0 ? (
            <StatusPill tone="warning" icon="mingcute:warning-line">
              {needCare} {needCare === 1 ? "needs" : "need"} attention
            </StatusPill>
          ) : active.length > 0 ? (
            <StatusPill tone="neutral" icon="mingcute:check-circle-line">
              All ready
            </StatusPill>
          ) : (
            "Nothing planned"
          )
        }
      />
      <Tile
        icon="mingcute:list-check-line"
        label="To do"
        value={toDo}
        target="attention"
        footnote={
          toDo === 0 ? (
            <StatusPill tone="neutral" icon="mingcute:check-circle-line">
              All caught up
            </StatusPill>
          ) : urgent > 0 ? (
            <StatusPill tone="warning" icon="mingcute:warning-line">
              {urgent} due this week
            </StatusPill>
          ) : (
            "Nothing urgent"
          )
        }
      />
      <Tile
        icon="mingcute:group-line"
        label="Present, last 30 days"
        value={pulse.present_30d}
        target="attendance"
        aside={<Sparkline values={pulse.months.map((m) => m.present)} />}
        footnote={
          change === null ? (
            "Nothing to compare yet"
          ) : change === 0 ? (
            "Same as the 30 days before"
          ) : (
            <StatusPill
              tone="neutral"
              icon={
                change > 0
                  ? "mingcute:arrow-up-line"
                  : "mingcute:arrow-down-line"
              }
            >
              {change > 0 ? "Up" : "Down"} {Math.abs(change)}%
            </StatusPill>
          )
        }
      />
      <Tile
        icon="mingcute:hand-heart-line"
        label="Show-up rate"
        value={rate === null ? "–" : `${rate}%`}
        target="attendance"
        footnote={
          rate === null ? (
            "No registrations in 90 days"
          ) : (
            <span className="flex w-full flex-col gap-1.5">
              <span
                className="block h-2 overflow-hidden rounded-full bg-brand-tint"
                aria-hidden
              >
                <span
                  className="block h-full rounded-full bg-primary"
                  style={{ width: `${rate}%` }}
                />
              </span>
              {pulse.present_90d} of {pulse.registered_90d} came · 90 days
            </span>
          )
        }
      />
    </ul>
  )
}

interface TileProps {
  icon: string
  label: string
  value: ReactNode
  footnote: ReactNode
  /** The id of the section the tile opens. */
  target: string
  aside?: ReactNode
}

function Tile({ icon, label, value, footnote, target, aside }: TileProps) {
  return (
    <li className="min-w-0">
      <button
        type="button"
        onClick={() => openSection(target)}
        className={cn(
          "flex h-full w-full flex-col gap-2 rounded-2xl border border-brand-outline bg-white p-3 text-left shadow-card md:p-4",
          CLICKABLE_CARD
        )}
      >
        <span className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2">
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-primary"
              aria-hidden
            >
              <Icon icon={icon} className="size-5" />
            </span>
            <span className="text-sm leading-tight font-semibold text-foreground">
              {label}
            </span>
          </span>
        </span>
        <span className="flex items-end justify-between gap-2">
          <span className="text-3xl leading-none font-bold text-primary tabular-nums md:text-4xl">
            {value}
          </span>
          {aside}
        </span>
        <span className="mt-auto flex flex-wrap items-center text-sm text-muted-foreground">
          {footnote}
        </span>
      </button>
    </li>
  )
}

/** Six months of attendance as a 2px line, the latest month dotted. */
function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null
  const width = 64
  const height = 28
  const max = Math.max(1, ...values)
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * (width - 4) + 2
    const y = height - 3 - (value / max) * (height - 6)
    return [x, y] as const
  })
  const [lastX, lastY] = points[points.length - 1]

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-7 w-16 shrink-0 text-primary"
      aria-hidden
    >
      <polyline
        points={points.map(([x, y]) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastX} cy={lastY} r={3} fill="currentColor" />
    </svg>
  )
}
