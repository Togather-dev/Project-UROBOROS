import { addDays, format } from "date-fns"

import type { DashboardWeekEvent } from "@/features/dashboard/types/dashboard.types"
import {
  plural,
  readinessIssues,
} from "@/features/dashboard/utils/dashboard.utils"
import { parseDateKey, toDateKey } from "@/features/events/utils/event-dates"
import { cn } from "@/lib/utils"

/** Dots drawn under a day before they stop adding information. */
const MAX_DOTS = 3

interface WeekStripProps {
  today: string
  events: DashboardWeekEvent[]
  /** The day the list is narrowed to, or null for the whole week. */
  selected: string | null
  onSelect: (day: string | null) => void
}

/**
 * Today and the next six days as pills: a dot per event, amber when it
 * needs attention. Choosing a day narrows the list; choosing it again shows
 * the whole week.
 */
export function WeekStrip({
  today,
  events,
  selected,
  onSelect,
}: WeekStripProps) {
  const start = parseDateKey(today)
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(start, index)
    const key = toDateKey(date)
    return {
      key,
      weekday: format(date, "EEE"),
      day: format(date, "d"),
      long: format(date, "EEEE d MMMM"),
      events: events.filter((event) => event.date === key),
    }
  })

  return (
    <div
      className="-mx-1 grid grid-cols-7 gap-1 px-1 sm:gap-1.5"
      role="group"
      aria-label="Choose a day"
    >
      {days.map((day) => {
        const isToday = day.key === today
        const isSelected = day.key === selected
        const active = day.events.filter((event) => !event.cancelled)
        const label = `${isToday ? "Today, " : ""}${day.long}: ${plural(active.length, "event")}`

        return (
          <button
            key={day.key}
            type="button"
            aria-pressed={isSelected}
            aria-label={label}
            onClick={() => onSelect(isSelected ? null : day.key)}
            className={cn(
              "flex min-h-16 min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl border py-2 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              isSelected
                ? "border-primary bg-primary text-primary-foreground"
                : isToday
                  ? "border-primary/40 bg-brand-tint text-primary hover:bg-brand-outline"
                  : "border-brand-outline bg-white text-foreground hover:bg-brand-surface"
            )}
          >
            {/* "Today" doesn't fit a phone's pill; the tint marks it there. */}
            <span className="text-xs font-semibold uppercase">
              {isToday ? (
                <>
                  <span className="sm:hidden">{day.weekday}</span>
                  <span className="hidden sm:inline">Today</span>
                </>
              ) : (
                day.weekday
              )}
            </span>
            <span className="text-lg leading-none font-bold tabular-nums">
              {day.day}
            </span>
            <span className="flex h-2 items-center gap-0.5" aria-hidden>
              {active.slice(0, MAX_DOTS).map((event) => (
                <span
                  key={event.id}
                  className={cn(
                    "size-1.5 rounded-full",
                    readinessIssues(event).length > 0
                      ? "bg-amber-500"
                      : isSelected
                        ? "bg-primary-foreground"
                        : "bg-primary"
                  )}
                />
              ))}
            </span>
          </button>
        )
      })}
    </div>
  )
}
