import { useMemo } from "react"
import { format } from "date-fns"
import { Navigate } from "react-router-dom"

import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { LoadError } from "@/features/configuration/components/load-error"
import { AttendanceChartCard } from "@/features/dashboard/components/attendance-chart-card"
import { DashboardHero } from "@/features/dashboard/components/dashboard-hero"
import { HeadlineTiles } from "@/features/dashboard/components/headline-tiles"
import { NeedsAttentionCard } from "@/features/dashboard/components/needs-attention-card"
import { SinceYesterdayCard } from "@/features/dashboard/components/since-yesterday-card"
import { WeekAgenda } from "@/features/dashboard/components/week-agenda"
import { useDashboardSummary } from "@/features/dashboard/hooks/use-dashboard-summary"
import {
  attentionTotal,
  briefing,
  buildAttentionRows,
  greeting,
  scopeChips,
} from "@/features/dashboard/utils/dashboard.utils"
import {
  londonClock,
  londonToday,
  parseDateKey,
} from "@/features/events/utils/event-dates"
import { PERMISSIONS } from "@/features/permissions/constants"
import { usePermissionChecker } from "@/features/permissions/hooks/use-permissions"
import { useUser } from "@/hooks/useUser"
import { PermissionDeniedError } from "@/lib/errors"
import { cn } from "@/lib/utils"

/**
 * Sections rise and fade in one after another. Without motion they are
 * simply there.
 */
const enter = (delay: string) =>
  cn(
    "animation-duration-500 fill-mode-both motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3",
    delay
  )

/** Section anchors, for the headline tiles. */
const SECTION_IDS = {
  week: "week",
  attention: "attention",
  attendance: "attendance",
}

/**
 * The leaders' dashboard, for holders of `dashboard.view` (Admins and
 * Coordinators by default). Under the parish banner it answers, top to
 * bottom: what's on this week and is it ready, what's waiting for me, what's
 * new since yesterday, then the attendance trend. Everyone else goes to
 * Announcements.
 */
export default function DashboardPage() {
  const { can, isLoading: permissionsLoading } = usePermissionChecker()
  const allowed = can(PERMISSIONS.viewDashboard)
  const { data: profile } = useUser()
  const summary = useDashboardSummary(allowed)
  const data = summary.data

  const rows = useMemo(
    () =>
      data ? buildAttentionRows(data.attention, data.week, data.today) : [],
    [data]
  )

  // Wait for the keys before drawing anything, so someone without the key
  // isn't shown a flash of the dashboard on the way to Announcements.
  if (permissionsLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Spinner className="size-6 text-primary" />
      </div>
    )
  }
  if (!allowed || summary.error instanceof PermissionDeniedError) {
    return <Navigate to="/announcements" replace />
  }

  const today = data?.today ?? londonToday()
  const firstName = profile?.first_name?.trim()
  const activeThisWeek = data?.week.filter((event) => !event.cancelled).length

  return (
    <div className="h-full overflow-y-auto p-2 sm:p-4 md:p-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col">
        <DashboardHero
          className={enter("delay-0")}
          greeting={`${greeting(londonClock())}${firstName ? `, ${firstName}` : ""}`}
          date={format(parseDateKey(today), "EEEE d MMMM")}
          briefing={
            data
              ? briefing(activeThisWeek ?? 0, attentionTotal(rows))
              : undefined
          }
          chips={data ? scopeChips(data.scope) : []}
        />

        {summary.isError ? (
          <div className="mx-auto mt-4 w-full max-w-2xl">
            <LoadError
              title="Couldn't load the dashboard"
              onRetry={() => summary.refetch()}
            />
          </div>
        ) : !data ? (
          <DashboardSkeleton />
        ) : (
          <>
            <HeadlineTiles
              className={cn(
                "relative z-10 -mt-10 px-2 sm:px-4 md:-mt-14 md:px-6",
                enter("delay-100")
              )}
              summary={data}
              rows={rows}
            />

            {/* One column in reading order; from xl, two columns: the week
                and the trend on the left, the to-do list and what's new on
                the right. */}
            <div className="mt-3 flex flex-col gap-3 md:mt-4 md:gap-4 xl:flex-row xl:items-start">
              <div className="contents xl:flex xl:min-w-0 xl:flex-3 xl:flex-col xl:gap-4">
                <WeekAgenda
                  id={SECTION_IDS.week}
                  className={cn("order-1", enter("delay-150"))}
                  events={data.week}
                  today={data.today}
                  canCreateEvents={can(PERMISSIONS.createEvents)}
                />
                <AttendanceChartCard
                  id={SECTION_IDS.attendance}
                  className={cn("order-4", enter("delay-300"))}
                  months={data.pulse.months}
                />
              </div>
              <div className="contents xl:flex xl:min-w-0 xl:flex-2 xl:flex-col xl:gap-4">
                <NeedsAttentionCard
                  id={SECTION_IDS.attention}
                  className={cn("order-2", enter("delay-200"))}
                  rows={rows}
                />
                <SinceYesterdayCard
                  className={cn("order-3", enter("delay-300"))}
                  since={data.since_yesterday}
                  generatedAt={data.generated_at}
                  refreshing={summary.isFetching}
                  onRefresh={() => summary.refetch()}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/** The page's shape while the figures load, under the live hero. */
function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading the dashboard">
      <div className="relative z-10 -mt-10 grid grid-cols-2 gap-2 px-2 sm:px-4 md:-mt-14 md:gap-3 md:px-6 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="flex h-32 flex-col gap-3 rounded-2xl border border-brand-outline bg-white p-4 shadow-card"
          >
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-9 w-16" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-3 md:mt-4 md:gap-4 xl:flex-row xl:items-start">
        <div className="flex flex-col gap-3 md:gap-4 xl:flex-3">
          <Skeleton className="h-96 rounded-3xl" />
          <Skeleton className="hidden h-80 rounded-3xl xl:block" />
        </div>
        <div className="flex flex-col gap-3 md:gap-4 xl:flex-2">
          <Skeleton className="h-72 rounded-3xl" />
          <Skeleton className="h-56 rounded-3xl" />
        </div>
      </div>
    </div>
  )
}
