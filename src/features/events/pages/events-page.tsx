import { Icon } from "@iconify/react"
import { Link, useSearchParams } from "react-router-dom"

import CartoonizedChurch from "@/assets/images/CartoonizedChurch.png"
import { AppText } from "@/components/common/AppText"
import { Button } from "@/components/ui/button"
import {
  EventDetail,
  type EventView,
} from "@/features/events/components/event-detail"
import { EventList } from "@/features/events/components/event-list"
import type { EventFilter } from "@/features/events/types/event.types"
import {
  parseMonthParam,
  toMonthParam,
  type MonthPeriod,
} from "@/features/events/utils/event-dates"
import { isEventFilter } from "@/features/events/utils/event.utils"
import { eventPaths } from "@/features/events/utils/event-paths"
import { PERMISSIONS } from "@/features/permissions/constants"
import { usePermissionChecker } from "@/features/permissions/hooks/use-permissions"
import { cn } from "@/lib/utils"

/**
 * Events and the old Schedule in one place, laid out like Staging's
 * Scheduler. Everyone gets the same list and event pane; what each person can
 * do there comes from their permissions. The month, filter, search and open
 * event live in the URL so a view can be linked to and survives a reload.
 * Below `lg` one pane shows at a time.
 */
export default function EventsPage() {
  const [params, setParams] = useSearchParams()
  const { can } = usePermissionChecker()
  const canCreate = can(PERMISSIONS.createEvents)

  const filters: EventFilter[] = [
    "all",
    "ministries",
    ...(canCreate ? (["created"] as const) : []),
    ...(can(PERMISSIONS.manageAttendance) ||
    can(PERMISSIONS.manageAllAttendance)
      ? (["assigned"] as const)
      : []),
  ]

  const period = parseMonthParam(params.get("month"))
  const filterParam = params.get("filter")
  const filter: EventFilter =
    isEventFilter(filterParam) && filters.includes(filterParam)
      ? filterParam
      : "all"
  const search = params.get("q") ?? ""
  const eventId = params.get("eventId")
  const view: EventView =
    params.get("view") === "attendance" ? "attendance" : "details"

  const update = (
    change: (next: URLSearchParams) => void,
    options?: { replace?: boolean }
  ) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      change(next)
      // The old Attendance tab is now part of the one event page.
      next.delete("tab")
      return next
    }, options)

  const setPeriod = (value: MonthPeriod) =>
    update((next) => next.set("month", toMonthParam(value)))
  const setFilter = (value: EventFilter) =>
    update((next) =>
      value === "all" ? next.delete("filter") : next.set("filter", value)
    )
  // Typing replaces the history entry rather than adding one per key.
  const setSearch = (value: string) =>
    update((next) => (value ? next.set("q", value) : next.delete("q")), {
      replace: true,
    })
  const selectEvent = (id: string) =>
    update((next) => {
      next.set("eventId", id)
      next.delete("view")
    })
  const closeEvent = () =>
    update((next) => {
      next.delete("eventId")
      next.delete("view")
    })
  const setView = (value: EventView) =>
    update((next) =>
      value === "attendance"
        ? next.set("view", "attendance")
        : next.delete("view")
    )

  // The page title and Create event head the list, so the event pane on the
  // right can take the full height.
  const header = (
    <div className="mb-1 flex flex-col gap-0.5">
      <div className="flex items-center justify-between gap-3">
        <AppText variant="title" className="truncate">
          Events
        </AppText>
        {canCreate && (
          <Button
            className="shrink-0"
            render={<Link to={eventPaths.create} />}
            nativeButton={false}
          >
            <Icon icon="mingcute:add-line" />
            <span className="sm:hidden">Create</span>
            <span className="hidden sm:inline">Create event</span>
          </Button>
        )}
      </div>
      <AppText variant="description">
        Masses, ministry events and parish gatherings
      </AppText>
    </div>
  )

  return (
    <div className="flex h-full min-h-0 overflow-hidden lg:gap-6 lg:p-6 xl:gap-8">
      <aside
        aria-label="Events"
        className={cn(
          "min-h-0 w-full lg:w-[26rem] lg:shrink-0 xl:w-[28rem]",
          eventId && "hidden lg:block"
        )}
      >
        <EventList
          header={header}
          period={period}
          filter={filter}
          filters={filters}
          search={search}
          selectedId={eventId}
          onPeriodChange={setPeriod}
          onFilterChange={setFilter}
          onSearchChange={setSearch}
          onSelect={selectEvent}
        />
      </aside>

      <div
        className={cn(
          "min-h-0 min-w-0 flex-1 overflow-hidden bg-white lg:rounded-2xl lg:border-2 lg:border-brand-outline",
          eventId ? "flex flex-col" : "hidden lg:flex"
        )}
      >
        {eventId ? (
          <EventDetail
            eventId={eventId}
            view={view}
            onViewChange={setView}
            onClose={closeEvent}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <img
              src={CartoonizedChurch}
              alt=""
              className="mb-2 w-56 max-w-full opacity-90"
            />
            <p className="text-xl font-bold text-primary">
              Choose an event to see the details
            </p>
            <p className="max-w-sm text-base text-foreground/80">
              Pick any event from the list on the left. You'll see when it is,
              who it's for, and how to register your family.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
