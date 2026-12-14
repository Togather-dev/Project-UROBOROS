import { useState } from "react"
import { Icon } from "@iconify/react"
import { Link } from "react-router-dom"

import CartoonizedChurch from "@/assets/images/CartoonizedChurch.png"
import { Button } from "@/components/ui/button"
import { DashboardCard } from "@/features/dashboard/components/dashboard-card"
import { WeekStrip } from "@/features/dashboard/components/week-strip"
import type { DashboardWeekEvent } from "@/features/dashboard/types/dashboard.types"
import {
  eventStatuses,
  plural,
  STATUS_STYLES,
} from "@/features/dashboard/utils/dashboard.utils"
import {
  dayHeading,
  groupEventsByDay,
  splitEventTime,
} from "@/features/events/utils/event-dates"
import { eventPaths } from "@/features/events/utils/event-paths"
import { cn } from "@/lib/utils"

/** Cards shown for the whole week before "See all". */
const MAX_ROWS = 8

interface WeekAgendaProps {
  id?: string
  events: DashboardWeekEvent[]
  today: string
  canCreateEvents: boolean
  className?: string
}

/**
 * Today and the next six days, each event with what it still needs: the
 * first thing a leader checks in the morning.
 */
export function WeekAgenda({
  id,
  events,
  today,
  canCreateEvents,
  className,
}: WeekAgendaProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const visible = selected
    ? events.filter((event) => event.date === selected)
    : events.slice(0, MAX_ROWS)
  const hidden = selected ? 0 : events.length - visible.length

  return (
    <DashboardCard
      id={id}
      title="Today & this week"
      icon="mingcute:calendar-2-line"
      subtitle={`${plural(events.length, "event")} in the next 7 days`}
      className={className}
      action={
        events.length > 0 && (
          <Link
            to={eventPaths.list}
            className="inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-sm font-semibold text-primary underline-offset-4 outline-none hover:bg-brand-surface hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {hidden > 0 ? `See all ${events.length}` : "Open Events"}
            <Icon icon="mingcute:right-line" className="size-4" aria-hidden />
          </Link>
        )
      }
    >
      {events.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-brand-surface px-4 py-8 text-center">
          <img src={CartoonizedChurch} alt="" className="mb-1 w-32" />
          <p className="text-lg font-bold text-primary">No events this week</p>
          <p className="max-w-sm text-base text-foreground">
            Nothing is planned from today to the next six days.
          </p>
          {canCreateEvents && (
            <Button
              variant="outline"
              className="mt-2"
              render={<Link to={eventPaths.create} />}
              nativeButton={false}
            >
              <Icon icon="mingcute:add-line" aria-hidden />
              Create event
            </Button>
          )}
        </div>
      ) : (
        <>
          <WeekStrip
            today={today}
            events={events}
            selected={selected}
            onSelect={setSelected}
          />

          {visible.length === 0 ? (
            <p className="rounded-2xl bg-brand-surface px-4 py-6 text-center text-base text-foreground">
              Nothing on {dayHeading(selected!, today).date}.
            </p>
          ) : (
            <div className="flex flex-col gap-4" aria-live="polite">
              {groupEventsByDay(visible).map((day) => {
                const heading = dayHeading(day.date, today)
                return (
                  <div key={day.date} className="flex flex-col gap-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      {heading.relative ? (
                        <>
                          <span className="text-primary">
                            {heading.relative}
                          </span>
                          <span className="font-normal"> · {heading.date}</span>
                        </>
                      ) : (
                        heading.date
                      )}
                    </h3>
                    <ul className="flex flex-col gap-2">
                      {day.events.map((event) => (
                        <li key={event.id}>
                          <EventCard event={event} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </DashboardCard>
  )
}

function EventCard({ event }: { event: DashboardWeekEvent }) {
  const time = splitEventTime(event.time)
  const statuses = eventStatuses(event)
  const chevron = (
    <Icon
      icon="mingcute:right-line"
      className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5"
      aria-hidden
    />
  )

  return (
    <Link
      to={eventPaths.event(event)}
      className={cn(
        // Phones stack the card so the counts and pills get the full width;
        // from sm the time sits in a block on the left.
        "group flex flex-col gap-2 rounded-2xl border border-brand-outline bg-white p-3 transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card focus-visible:ring-3 focus-visible:ring-ring/50 sm:min-h-18 sm:flex-row sm:items-center sm:gap-3 sm:p-2.5 sm:pr-3",
        event.cancelled && "bg-brand-surface"
      )}
    >
      {/* Phones: the time as a chip, with the chevron opposite. */}
      <span className="flex items-center justify-between gap-2 sm:hidden">
        <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-brand-tint px-3 text-sm font-bold text-primary tabular-nums">
          <Icon icon="mingcute:time-line" className="size-4" aria-hidden />
          {time ? `${time.clock} ${time.meridiem}` : "All day"}
        </span>
        {chevron}
      </span>

      <span className="hidden w-16 shrink-0 flex-col items-center justify-center self-stretch rounded-xl bg-brand-tint px-1 py-2 text-primary sm:flex">
        {time ? (
          <>
            <span className="text-lg leading-none font-bold tabular-nums">
              {time.clock}
            </span>
            <span className="text-xs font-semibold">{time.meridiem}</span>
          </>
        ) : (
          <span className="text-sm leading-tight font-semibold">All day</span>
        )}
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span
          className={cn(
            "text-base leading-snug font-semibold text-foreground sm:truncate",
            event.cancelled && "line-through"
          )}
        >
          {event.name}
        </span>
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground">
          <span className="inline-flex items-center gap-1">
            <Icon
              icon="mingcute:group-line"
              className="size-4 text-primary"
              aria-hidden
            />
            {plural(event.registered, "registered", "registered")}
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon
              icon="mingcute:hand-heart-line"
              className="size-4 text-primary"
              aria-hidden
            />
            {plural(event.volunteers, "volunteer")}
          </span>
        </span>
        {statuses.length > 0 && (
          <span className="flex flex-wrap gap-1.5 pt-0.5">
            {statuses.map((status) => (
              <StatusPill key={status} status={status} />
            ))}
          </span>
        )}
      </span>

      <span className="hidden sm:block">{chevron}</span>
    </Link>
  )
}

function StatusPill({ status }: { status: keyof typeof STATUS_STYLES }) {
  const style = STATUS_STYLES[status]
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-full px-2 text-sm font-semibold ring-1",
        style.className
      )}
    >
      <Icon icon={style.icon} className="size-4 shrink-0" aria-hidden />
      {style.label}
    </span>
  )
}
