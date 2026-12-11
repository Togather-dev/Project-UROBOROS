import { useEffect, useMemo, useRef, type ReactNode } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EventCard } from "@/features/events/components/event-card"
import { EventsEmpty } from "@/features/events/components/events-empty"
import { MonthPicker } from "@/features/events/components/month-picker"
import { useEvents, useMyEventMarks } from "@/features/events/hooks/use-events"
import type { EventFilter } from "@/features/events/types/event.types"
import {
  currentPeriod,
  dayHeading,
  formatPeriod,
  groupEventsByDay,
  londonToday,
  periodRange,
  type MonthPeriod,
} from "@/features/events/utils/event-dates"
import {
  FILTER_LABELS,
  isEventFilter,
  matchesEventSearch,
} from "@/features/events/utils/event.utils"
import { PERMISSIONS } from "@/features/permissions/constants"
import { usePermissionChecker } from "@/features/permissions/hooks/use-permissions"
import { cn } from "@/lib/utils"

interface EventListProps {
  /** Above the search, pinned with it: the page title and actions. */
  header?: ReactNode
  period: MonthPeriod
  filter: EventFilter
  /** The filters this user is offered, "all" first. */
  filters: EventFilter[]
  search: string
  selectedId: string | null
  onPeriodChange: (period: MonthPeriod) => void
  onFilterChange: (filter: EventFilter) => void
  onSearchChange: (search: string) => void
  onSelect: (eventId: string) => void
}

/**
 * The left pane: search, filter chips and the month, then the month's
 * events gathered under a heading per day ("Today", "Tomorrow", …).
 */
export function EventList({
  header,
  period,
  filter,
  filters,
  search,
  selectedId,
  onPeriodChange,
  onFilterChange,
  onSearchChange,
  onSelect,
}: EventListProps) {
  const range = periodRange(period)
  const { data, isPending, isError, isPlaceholderData, refetch } = useEvents(
    range,
    filter
  )
  const query = search.trim()
  const events = useMemo(
    () => (data ?? []).filter((event) => matchesEventSearch(event, query)),
    [data, query]
  )
  const days = useMemo(() => groupEventsByDay(events), [events])
  const eventIds = useMemo(() => (data ?? []).map((event) => event.id), [data])
  const { data: marks } = useMyEventMarks(eventIds)
  const { can } = usePermissionChecker()
  const showCreator =
    can(PERMISSIONS.createEvents) || can(PERMISSIONS.manageAllEvents)
  const today = londonToday()
  const firstUpcomingDay = days.find((day) => day.date >= today)?.date

  // The current month opens at today (or the next day with events), once.
  const listRef = useRef<HTMLDivElement>(null)
  const scrolledFor = useRef<string | null>(null)
  const periodKey = `${period.year}-${period.month}`
  const now = currentPeriod()
  const isCurrentMonth = period.year === now.year && period.month === now.month
  useEffect(() => {
    if (!data || isPlaceholderData || scrolledFor.current === periodKey) return
    scrolledFor.current = periodKey
    const list = listRef.current
    if (!list) return
    if (!isCurrentMonth) {
      list.scrollTop = 0
      return
    }
    const target = list.querySelector<HTMLElement>("[data-upcoming='true']")
    // The list is `relative`, so offsetTop is measured from its top.
    if (target) list.scrollTop = target.offsetTop
  }, [data, isPlaceholderData, periodKey, isCurrentMonth])

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-col gap-2.5 border-b border-brand-outline p-4 lg:px-1 lg:pt-0">
        {header}
        <div className="flex items-center gap-2">
          <InputGroup className="h-10 min-w-0 flex-1 rounded-full border-brand-outline bg-white">
            <InputGroupAddon className="pl-3.5">
              <Icon icon="mingcute:search-line" className="size-5" />
            </InputGroupAddon>
            <InputGroupInput
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search events"
              aria-label="Search events"
              className="text-base md:text-base"
            />
            {search && (
              <InputGroupAddon align="inline-end" className="pr-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 text-primary"
                  aria-label="Clear search"
                  onClick={() => onSearchChange("")}
                >
                  <Icon icon="mingcute:close-line" className="size-5" />
                </Button>
              </InputGroupAddon>
            )}
          </InputGroup>

          {filters.length > 1 && (
            <Select
              items={filters.map((option) => ({
                value: option,
                label: FILTER_LABELS[option],
              }))}
              value={filter}
              onValueChange={(value) => {
                if (isEventFilter(value)) onFilterChange(value)
              }}
            >
              <SelectTrigger
                aria-label="Filter events"
                className={cn(
                  "h-10 max-w-[55%] shrink-0 border-brand-outline bg-white pr-2 pl-3.5 text-base text-primary hover:bg-brand-surface data-[size=default]:h-10",
                  filter !== "all" && "border-primary bg-brand-tint"
                )}
              >
                <Icon icon="mingcute:filter-line" className="size-5" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                align="end"
                alignItemWithTrigger={false}
                className="min-w-52"
              >
                <SelectGroup>
                  {filters.map((option) => (
                    <SelectItem
                      key={option}
                      value={option}
                      className="py-2 pl-2.5 text-base"
                    >
                      {FILTER_LABELS[option]}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )}
        </div>

        <MonthPicker period={period} onChange={onPeriodChange} />
      </div>

      <div
        ref={listRef}
        className={cn(
          "relative min-h-0 flex-1 overflow-y-auto px-4 pb-6 transition-opacity lg:px-1",
          isPlaceholderData && "opacity-60"
        )}
        aria-busy={isPending || isPlaceholderData}
      >
        {isPending ? (
          <ListSkeleton />
        ) : isError ? (
          <EventsEmpty
            icon="mingcute:wifi-off-line"
            tone="danger"
            title="We couldn't load the events"
            description="Please check your internet connection and try again."
            action={
              <Button variant="outline" onClick={() => void refetch()}>
                <Icon icon="mingcute:refresh-2-line" />
                Try again
              </Button>
            }
          />
        ) : events.length === 0 ? (
          <EventsEmpty
            icon={query ? "mingcute:search-line" : "mingcute:calendar-2-line"}
            title={
              query
                ? `No events match "${query}"`
                : `No events in ${formatPeriod(period)}`
            }
            description={
              query
                ? "Check the spelling, or try another word or month."
                : filter === "all"
                  ? "Use the arrows above to look at another month."
                  : `Nothing under "${FILTER_LABELS[filter]}" this month.`
            }
            action={
              (query || filter !== "all") && (
                <Button
                  variant="outline"
                  onClick={() => {
                    onSearchChange("")
                    onFilterChange("all")
                  }}
                >
                  Show all events
                </Button>
              )
            }
          />
        ) : (
          <div className="flex flex-col">
            {days.map((day) => {
              const heading = dayHeading(day.date, today)
              return (
                <section
                  key={day.date}
                  aria-labelledby={`day-${day.date}`}
                  data-upcoming={day.date === firstUpcomingDay}
                >
                  <h3
                    id={`day-${day.date}`}
                    className="sticky top-0 z-10 -mx-1 flex items-center gap-2 bg-white px-1 pt-3 pb-1.5 text-base text-primary"
                  >
                    {heading.relative && (
                      <span className="font-bold">{heading.relative}</span>
                    )}
                    <span
                      className={cn(
                        heading.relative ? "text-foreground/80" : "font-bold"
                      )}
                    >
                      {heading.date}
                    </span>
                    {heading.isPast && (
                      <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-sm font-medium text-foreground/80">
                        Past
                      </span>
                    )}
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {day.events.map((event) => (
                      <li key={event.id}>
                        <EventCard
                          event={event}
                          isToday={heading.isToday}
                          selected={event.id === selectedId}
                          showCreator={showCreator}
                          registered={marks?.registered.has(event.id) ?? false}
                          volunteering={
                            marks?.volunteering.has(event.id) ?? false
                          }
                          onSelect={() => onSelect(event.id)}
                        />
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-2.5 pt-4" aria-hidden>
      <Skeleton className="mb-1 h-5 w-48" />
      {Array.from({ length: 4 }, (_, i) => (
        <div
          key={i}
          className="flex gap-4 rounded-2xl bg-brand-surface px-4 py-4"
        >
          <Skeleton className="h-10 w-14 rounded-md" />
          <div className="flex flex-1 flex-col gap-2.5">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}
