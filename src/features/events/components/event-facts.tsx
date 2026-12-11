import type { ReactNode } from "react"
import { Icon } from "@iconify/react"

import type { EventDetail } from "@/features/events/types/event.types"
import {
  formatEventTime,
  formatLongDate,
} from "@/features/events/utils/event-dates"

/**
 * When it is, who can come and what kind of event, one labelled line each,
 * so nothing has to be decoded from a run of dots.
 */
export function EventFacts({ event }: { event: EventDetail }) {
  const ministry = event.ministry?.ministry_name
  const isPrivate = event.visibility === "private"

  return (
    <dl className="grid gap-x-6 gap-y-3 rounded-xl bg-brand-surface p-3 sm:grid-cols-2">
      <Fact icon="mingcute:calendar-2-line" label="Date">
        {formatLongDate(event.date)}
      </Fact>
      <Fact icon="mingcute:time-line" label="Time">
        {formatEventTime(event.time) ?? "No set time"}
      </Fact>
      <Fact
        icon={isPrivate ? "mingcute:lock-line" : "mingcute:world-2-line"}
        label="Who can come"
      >
        {isPrivate
          ? ministry
            ? `Members of ${ministry} only`
            : "Ministry members only"
          : "Everyone in the parish"}
      </Fact>
      {event.category && (
        <Fact icon="mingcute:tag-line" label="Type of event">
          {event.category}
        </Fact>
      )}
    </dl>
  )
}

function Fact({
  icon,
  label,
  children,
}: {
  icon: string
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-center gap-3">
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-primary"
        aria-hidden
      >
        <Icon icon={icon} className="size-5" />
      </span>
      <div className="flex min-w-0 flex-col">
        <dt className="text-sm leading-tight text-foreground/80">{label}</dt>
        <dd className="text-base font-semibold text-primary">{children}</dd>
      </div>
    </div>
  )
}
