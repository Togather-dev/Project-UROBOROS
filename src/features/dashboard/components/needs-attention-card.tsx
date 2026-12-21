import { Icon } from "@iconify/react"
import { Link } from "react-router-dom"

import { DashboardCard } from "@/features/dashboard/components/dashboard-card"
import {
  attentionTotal,
  type AttentionRow,
  type AttentionTone,
} from "@/features/dashboard/utils/dashboard.utils"
import { cn } from "@/lib/utils"

/** Links listed under a row before "and N more". */
const MAX_LINKS = 3

/** The left accent and count square per tone. */
const TONE_STYLES: Record<AttentionTone, { accent: string; count: string }> = {
  urgent: {
    accent: "border-l-amber-500",
    count: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  inbox: {
    accent: "border-l-primary",
    count: "bg-brand-tint text-primary ring-brand-outline",
  },
  housekeeping: {
    accent: "border-l-brand-muted",
    count: "bg-brand-surface text-primary ring-brand-outline",
  },
}

interface NeedsAttentionCardProps {
  id?: string
  rows: AttentionRow[]
  className?: string
}

/**
 * A to-do list, most urgent first: only rows with something to do are
 * shown, so the card can reach "All caught up".
 */
export function NeedsAttentionCard({
  id,
  rows,
  className,
}: NeedsAttentionCardProps) {
  return (
    <DashboardCard
      id={id}
      title="Needs your attention"
      icon="mingcute:list-check-line"
      count={attentionTotal(rows)}
      subtitle={rows.length > 0 ? "Most urgent first" : "Everything is in hand"}
      highlightItems
      className={className}
    >
      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-8 text-center ring-1 ring-emerald-200">
          <span
            className="flex size-14 items-center justify-center rounded-full bg-white text-emerald-700 shadow-sm"
            aria-hidden
          >
            <Icon icon="mingcute:check-circle-fill" className="size-8" />
          </span>
          <p className="text-lg font-bold text-emerald-900">All caught up</p>
          <p className="text-base text-emerald-900">
            Nothing is waiting for you today.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {rows.map((row) => (
            <li key={row.key}>
              <AttentionItem row={row} />
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  )
}

function AttentionItem({ row }: { row: AttentionRow }) {
  // Lists without a page to continue on are short (forms) and shown whole.
  const links = row.links ?? []
  const shown = row.moreTo ? links.slice(0, MAX_LINKS) : links
  const more = links.length - shown.length
  const tone = TONE_STYLES[row.tone]

  const head = (
    <>
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold tabular-nums ring-1",
          tone.count
        )}
      >
        {row.count}
      </span>
      <span className="flex min-w-0 flex-1 items-start gap-1.5 text-base leading-snug font-semibold text-foreground">
        <Icon
          icon={row.icon}
          className="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden
        />
        <span>
          <span className="sr-only">{row.count} </span>
          {row.title}
        </span>
      </span>
    </>
  )

  // Lights up for a moment when the To do tile opens the section.
  const frame = cn(
    "rounded-2xl border border-l-4 border-brand-outline bg-white transition-all duration-300 group-data-[spotlight]/section:bg-brand-surface group-data-[spotlight]/section:ring-3 group-data-[spotlight]/section:ring-primary/30",
    tone.accent
  )

  if (row.to) {
    return (
      <Link
        to={row.to}
        className={cn(
          frame,
          "group flex min-h-16 items-center gap-3 p-3 transition-all duration-200 outline-none hover:-translate-y-0.5 hover:shadow-card focus-visible:ring-3 focus-visible:ring-ring/50"
        )}
      >
        {head}
        <Icon
          icon="mingcute:right-line"
          className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </Link>
    )
  }

  return (
    <div className={cn(frame, "flex flex-col gap-2 p-3")}>
      <div className="flex items-center gap-3">{head}</div>
      <ul className="flex flex-col gap-1 sm:pl-14">
        {shown.map((link) => (
          <li key={link.key}>
            <Link
              to={link.to}
              className="group -mx-2 flex min-h-11 items-center gap-2 rounded-xl px-2 py-1 text-sm outline-none hover:bg-brand-surface focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-primary">
                  {link.label}
                </span>
                {link.meta && (
                  <span className="block text-muted-foreground">
                    {link.meta}
                  </span>
                )}
              </span>
              <Icon
                icon="mingcute:right-line"
                className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </li>
        ))}
        {more > 0 && row.moreTo && (
          <li>
            <Link
              to={row.moreTo}
              className="inline-flex min-h-9 items-center text-sm font-semibold text-primary underline underline-offset-4"
            >
              and {more} more
            </Link>
          </li>
        )}
      </ul>
    </div>
  )
}
