import type { ReactNode } from "react"
import { Icon } from "@iconify/react"

import type { DashboardSummary } from "@/features/dashboard/types/dashboard.types"
import {
  attentionTotal,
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
  const waiting = attentionTotal(rows)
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
            <Chip tone="warning" icon="mingcute:warning-line">
              {needCare} need attention
            </Chip>
          ) : active.length > 0 ? (
            <Chip tone="good" icon="mingcute:check-circle-line">
              All ready
            </Chip>
          ) : (
            "Nothing planned"
          )
        }
      />
      <Tile
        icon="mingcute:list-check-line"
        label="To do"
        value={waiting}
        target="attention"
        footnote={
          waiting === 0 ? (
            <Chip tone="good" icon="mingcute:check-circle-line">
              All caught up
            </Chip>
          ) : urgent > 0 ? (
            <Chip tone="warning" icon="mingcute:warning-line">
              {urgent} due this week
            </Chip>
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
            <Chip
              tone={change > 0 ? "good" : "warning"}
              icon={
                change > 0
                  ? "mingcute:arrow-up-line"
                  : "mingcute:arrow-down-line"
              }
            >
              {change > 0 ? "Up" : "Down"} {Math.abs(change)}%
            </Chip>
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
        className="group flex h-full w-full flex-col gap-2 rounded-2xl border border-brand-outline bg-white p-3 text-left shadow-card transition-all duration-300 outline-none hover:-translate-y-0.5 hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50 md:p-4"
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

/** A word-and-icon chip in a status colour: good or warning. */
function Chip({
  tone,
  icon,
  children,
}: {
  tone: "good" | "warning"
  icon: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-full px-2 text-sm font-semibold ring-1",
        tone === "good"
          ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
          : "bg-amber-50 text-amber-800 ring-amber-200"
      )}
    >
      <Icon icon={icon} className="size-4 shrink-0" aria-hidden />
      {children}
    </span>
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
