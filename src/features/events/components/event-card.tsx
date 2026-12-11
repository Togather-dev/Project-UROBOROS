import type { ReactNode } from "react"
import { Icon } from "@iconify/react"

import type { EventItem } from "@/features/events/types/event.types"
import { splitEventTime } from "@/features/events/utils/event-dates"
import { isCancelled } from "@/features/events/utils/event.utils"
import { fullName } from "@/lib/format"
import { cn } from "@/lib/utils"

interface EventCardProps {
  event: EventItem
  /** The day heading already says the date; "today" only adds emphasis. */
  isToday: boolean
  selected: boolean
  /** "Created by …", for people who create or run events. */
  showCreator: boolean
  registered: boolean
  volunteering: boolean
  onSelect: () => void
}

/**
 * One event in the agenda, kept short: the time on its own at the left, so
 * the day can be read down the column; then the name, who it's for, and the
 * user's own status in words. The description and type are on the event.
 */
export function EventCard({
  event,
  isToday,
  selected,
  showCreator,
  registered,
  volunteering,
  onSelect,
}: EventCardProps) {
  const cancelled = isCancelled(event)
  const creator = fullName(event.creator, "")
  const time = splitEventTime(event.time)
  const isPrivate = event.visibility === "private"

  const ministry = event.ministry?.ministry_name

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "flex w-full items-stretch gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        selected
          ? "border-primary bg-brand-tint"
          : "border-transparent bg-brand-surface hover:border-brand-outline hover:bg-brand-tint/60",
        isToday && !selected && "border-brand-outline"
      )}
    >
      <span
        className={cn(
          "flex w-14 shrink-0 flex-col justify-center border-r border-brand-outline pr-2",
          cancelled ? "text-foreground/60" : "text-primary"
        )}
      >
        {time ? (
          <>
            <span className="text-lg leading-tight font-bold tabular-nums">
              {time.clock}
            </span>
            <span className="text-sm leading-tight font-semibold">
              {time.meridiem}
            </span>
          </>
        ) : (
          <span className="text-sm leading-tight font-semibold">All day</span>
        )}
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-base leading-snug font-bold text-primary">
          {event.name}
        </span>
        <Fact icon={isPrivate ? "mingcute:lock-line" : "mingcute:world-2-line"}>
          {isPrivate
            ? `${ministry ?? "Ministry"} members only`
            : (ministry ?? "Parish")}
        </Fact>
        {showCreator && creator && (
          <Fact icon="mingcute:user-3-line">Created by {creator}</Fact>
        )}
        {(cancelled || registered || volunteering) && (
          <span className="flex flex-wrap gap-1.5 pt-1">
            {cancelled && (
              <Tag className="bg-destructive/10 text-destructive">
                <Icon icon="mingcute:close-circle-line" />
                Cancelled
              </Tag>
            )}
            {!cancelled && registered && (
              <Tag className="bg-primary text-primary-foreground">
                <Icon icon="mingcute:check-circle-fill" />
                You're registered
              </Tag>
            )}
            {!cancelled && volunteering && (
              <Tag>
                <Icon icon="mingcute:hand-heart-line" />
                Volunteering
              </Tag>
            )}
          </span>
        )}
      </span>
    </button>
  )
}

function Fact({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <span className="flex items-center gap-2 text-sm text-foreground/80">
      <Icon icon={icon} className="size-4 shrink-0 text-primary" aria-hidden />
      <span className="truncate">{children}</span>
    </span>
  )
}

function Tag({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-sm font-semibold text-primary [&_svg]:size-3.5",
        className
      )}
    >
      {children}
    </span>
  )
}
