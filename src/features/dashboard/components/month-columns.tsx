import { useEffect, useState } from "react"
import { format, parse } from "date-fns"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { DashboardMonth } from "@/features/dashboard/types/dashboard.types"
import { showUpRate } from "@/features/dashboard/utils/dashboard.utils"

/**
 * Registered vs present by month. Present is the point and registered its
 * context, so present is drawn in the primary brown over a pale registered
 * bar on the same baseline (present is always a share of registered).
 * Hovering or focusing a month gives its figures; the table view lists them,
 * and only the busiest month carries a value label.
 */

const monthDate = (month: string) => parse(month, "yyyy-MM", new Date())
const shortMonth = (month: string) => format(monthDate(month), "MMM")
const longMonth = (month: string) => format(monthDate(month), "MMMM yyyy")

/** A round top for the axis: 1, 2 or 5 times a power of ten. */
function niceMax(value: number) {
  if (value <= 4) return 4
  const power = 10 ** Math.floor(Math.log10(value))
  const step = [1, 2, 5, 10].find((n) => n * power >= value) ?? 10
  return step * power
}

function describe(month: DashboardMonth, isCurrent: boolean) {
  const rate = showUpRate(month.present, month.registered)
  const name = `${longMonth(month.month)}${isCurrent ? " so far" : ""}`
  if (month.registered === 0) return `${name}: no registrations`
  return `${name}: ${month.present} present of ${month.registered} registered (${rate}%)`
}

interface MonthColumnsProps {
  months: DashboardMonth[]
  /** The month to label with its present count (the busiest). */
  highlight?: number
}

export function MonthColumns({ months, highlight }: MonthColumnsProps) {
  const top = niceMax(Math.max(0, ...months.map((m) => m.registered)))
  const ticks = [top, top / 2, 0]
  const lastIndex = months.length - 1

  // Bars grow from the baseline on first paint; with reduced motion the
  // transition is off and they simply appear.
  const [grown, setGrown] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setGrown(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  const height = (value: number) => (grown ? `${(value / top) * 100}%` : "0%")

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground">
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-[3px] bg-primary" aria-hidden />
          Present
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-[3px] bg-brand-muted" aria-hidden />
          Registered
        </li>
      </ul>

      {/* pt-6 leaves room for the busiest month's label above a full bar. */}
      <div className="flex gap-2 pt-6">
        {/* Value axis: three quiet labels. */}
        <div
          className="flex h-44 flex-col justify-between text-right text-xs text-muted-foreground tabular-nums md:h-52"
          aria-hidden
        >
          {ticks.map((tick) => (
            <span key={tick} className="-my-2 leading-4">
              {tick}
            </span>
          ))}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="relative flex h-44 items-end gap-1 border-b border-brand-outline md:h-52">
            {/* Gridlines at the top and the middle. */}
            <span
              className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-brand-outline"
              aria-hidden
            />
            <span
              className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-brand-outline"
              aria-hidden
            />

            {months.map((month, index) => (
              <Tooltip key={month.month}>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      aria-label={describe(month, index === lastIndex)}
                      className="group relative flex h-full flex-1 cursor-default items-end justify-center rounded-t-lg outline-none hover:bg-brand-surface focus-visible:bg-brand-surface focus-visible:ring-3 focus-visible:ring-ring/50"
                    />
                  }
                >
                  <span className="relative flex h-full w-3/5 max-w-12 items-end">
                    <span
                      className="absolute inset-x-0 bottom-0 rounded-t-[4px] bg-brand-muted ease-out motion-safe:transition-[height] motion-safe:duration-700"
                      style={{ height: height(month.registered) }}
                    />
                    <span
                      className="absolute inset-x-0 bottom-0 rounded-t-[4px] bg-primary shadow-[0_-2px_0_0_var(--color-white)] ease-out group-hover:bg-primary/90 motion-safe:transition-[height] motion-safe:delay-100 motion-safe:duration-700"
                      style={{ height: height(month.present) }}
                    />
                    {index === highlight && (
                      <span
                        className="absolute inset-x-0 text-center text-sm font-bold text-foreground tabular-nums ease-out motion-safe:transition-[bottom] motion-safe:duration-700"
                        style={{
                          bottom: `calc(${height(month.registered)} + 4px)`,
                        }}
                        aria-hidden
                      >
                        {month.present}
                      </span>
                    )}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {describe(month, index === lastIndex)}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>

          <div className="flex gap-1 pt-1.5" aria-hidden>
            {months.map((month, index) => (
              <span
                key={month.month}
                className="flex flex-1 flex-col items-center text-xs text-foreground"
              >
                <span className="font-medium">{shortMonth(month.month)}</span>
                {index === lastIndex && (
                  <span className="text-muted-foreground">so far</span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** The chart's figures as a table, for reading exact values. */
export function MonthTable({ months }: { months: DashboardMonth[] }) {
  const lastIndex = months.length - 1

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Month</TableHead>
          <TableHead className="text-right">Registered</TableHead>
          <TableHead className="text-right">Present</TableHead>
          <TableHead className="text-right">Show-up</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[...months].reverse().map((month) => {
          const rate = showUpRate(month.present, month.registered)
          const isCurrent = months.indexOf(month) === lastIndex
          return (
            <TableRow key={month.month}>
              <TableCell>
                {longMonth(month.month)}
                {isCurrent && (
                  <span className="text-muted-foreground"> (so far)</span>
                )}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {month.registered}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {month.present}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {rate === null ? "–" : `${rate}%`}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
