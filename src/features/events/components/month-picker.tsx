import { useState } from "react"
import { Icon } from "@iconify/react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  currentPeriod,
  formatPeriod,
  periodYears,
  type MonthPeriod,
} from "@/features/events/utils/event-dates"
import { cn } from "@/lib/utils"

const MONTHS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  short: format(new Date(2026, i, 1), "MMM"),
  long: format(new Date(2026, i, 1), "MMMM"),
}))

const ARROW =
  "size-10 shrink-0 border-brand-outline bg-white text-primary hover:bg-brand-surface"

/**
 * Previous and next month either side of the month's name; the name opens
 * a grid of months with a year stepper, to jump further. Stays within the
 * years `periodYears` offers, and has a way back to this month.
 */
export function MonthPicker({
  period,
  onChange,
}: {
  period: MonthPeriod
  onChange: (period: MonthPeriod) => void
}) {
  const years = periodYears()
  const minYear = years[0]
  const maxYear = years.at(-1)!
  const index = period.year * 12 + period.month - 1
  const atStart = index <= minYear * 12
  const atEnd = index >= maxYear * 12 + 11
  const step = (delta: number) => {
    const next = index + delta
    onChange({ year: Math.floor(next / 12), month: (next % 12) + 1 })
  }

  const [open, setOpen] = useState(false)
  const [shownYear, setShownYear] = useState(period.year)
  const now = currentPeriod()
  const isCurrentMonth = period.year === now.year && period.month === now.month

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        className={ARROW}
        aria-label="Previous month"
        disabled={atStart}
        onClick={() => step(-1)}
      >
        <Icon icon="mingcute:left-line" className="size-5" />
      </Button>

      <Popover
        open={open}
        onOpenChange={(next) => {
          if (next) setShownYear(period.year)
          setOpen(next)
        }}
      >
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              className="h-10 min-w-0 flex-1 border-brand-outline bg-white text-base font-semibold text-primary hover:bg-brand-surface aria-expanded:bg-brand-surface"
              aria-label={`${formatPeriod(period)}. Choose another month`}
            />
          }
        >
          <span className="truncate">{formatPeriod(period)}</span>
          <Icon icon="mingcute:down-line" className="size-5 shrink-0" />
        </PopoverTrigger>
        <PopoverContent className="w-80 gap-3 p-3" align="center">
          <div className="flex items-center justify-between gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="size-11 text-primary"
              aria-label="Previous year"
              disabled={shownYear <= minYear}
              onClick={() => setShownYear((year) => year - 1)}
            >
              <Icon icon="mingcute:left-line" className="size-5" />
            </Button>
            <p
              className="text-lg font-bold text-primary tabular-nums"
              aria-live="polite"
            >
              {shownYear}
            </p>
            <Button
              variant="ghost"
              size="icon"
              className="size-11 text-primary"
              aria-label="Next year"
              disabled={shownYear >= maxYear}
              onClick={() => setShownYear((year) => year + 1)}
            >
              <Icon icon="mingcute:right-line" className="size-5" />
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {MONTHS.map((month) => {
              const selected =
                shownYear === period.year && month.value === period.month
              const isNow = shownYear === now.year && month.value === now.month
              return (
                <button
                  key={month.value}
                  type="button"
                  aria-label={`${month.long} ${shownYear}`}
                  aria-pressed={selected}
                  onClick={() => {
                    onChange({ year: shownYear, month: month.value })
                    setOpen(false)
                  }}
                  className={cn(
                    "h-12 rounded-xl border text-base font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-brand-outline bg-white text-primary hover:bg-brand-surface",
                    isNow && !selected && "border-primary/60 font-bold"
                  )}
                >
                  {month.short}
                </button>
              )
            })}
          </div>
          {!isCurrentMonth && (
            <Button
              variant="outline"
              className="h-11 border-brand-outline text-base text-primary hover:bg-brand-surface"
              onClick={() => {
                onChange(now)
                setOpen(false)
              }}
            >
              <Icon icon="mingcute:calendar-day-line" className="size-5" />
              Go to this month
            </Button>
          )}
        </PopoverContent>
      </Popover>

      <Button
        variant="outline"
        size="icon"
        className={ARROW}
        aria-label="Next month"
        disabled={atEnd}
        onClick={() => step(1)}
      >
        <Icon icon="mingcute:right-line" className="size-5" />
      </Button>
    </div>
  )
}
