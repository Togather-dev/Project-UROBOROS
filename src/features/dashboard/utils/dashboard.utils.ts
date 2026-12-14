import { differenceInCalendarDays, formatDistanceToNowStrict } from "date-fns"

import type {
  DashboardAttention,
  DashboardMonth,
  DashboardScope,
  DashboardWeekEvent,
} from "@/features/dashboard/types/dashboard.types"
import { dayHeading } from "@/features/events/utils/event-dates"
import { eventPaths } from "@/features/events/utils/event-paths"
import { formPaths } from "@/features/ministries/forms/utils/form-paths"

// ---------------------------------------------------------------------------
// Words
// ---------------------------------------------------------------------------

/** "Good morning" until noon, "Good afternoon" until six, then "Good evening". */
export function greeting(londonTime: string) {
  const hour = Number(londonTime.slice(0, 2))
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

/**
 * What a coordinator's figures cover, as chips under the greeting. Empty for
 * the whole parish, which needs no label.
 */
export function scopeChips(scope: DashboardScope) {
  if (scope.parish) return []
  if (scope.ministries.length === 0) return ["Events you created"]
  return scope.ministries.map((ministry) => ministry.name)
}

/** "1 event" / "3 events". */
export function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`
}

/** The one-line briefing under the greeting. */
export function briefing(eventsThisWeek: number, waiting: number) {
  const events =
    eventsThisWeek === 0
      ? "No events this week"
      : `${plural(eventsThisWeek, "event")} this week`
  const tasks =
    waiting === 0
      ? "all caught up"
      : `${plural(waiting, "thing")} waiting for you`
  return `${events} · ${tasks}`
}

/** "3 days" since a timestamp, for "oldest waiting 3 days". */
export function waitingFor(timestamp: string) {
  return formatDistanceToNowStrict(new Date(timestamp))
}

/** "today", "tomorrow" or "in 3 days" until a timestamp. */
export function closesIn(timestamp: string, now = new Date()) {
  const days = differenceInCalendarDays(new Date(timestamp), now)
  if (days <= 0) return "today"
  if (days === 1) return "tomorrow"
  return `in ${days} days`
}

/** "9:41 AM" in London, for "updated 9:41 AM". */
export function formatLondonTime(timestamp: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(timestamp))
    .toUpperCase()
}

// ---------------------------------------------------------------------------
// Figures
// ---------------------------------------------------------------------------

/** Present ÷ registered as a whole percentage; null when nobody registered. */
export function showUpRate(present: number, registered: number) {
  if (registered === 0) return null
  return Math.round((present / registered) * 100)
}

/**
 * The change from the previous period as a whole percentage, or null when
 * there is nothing to compare with.
 */
export function percentChange(current: number, previous: number) {
  if (previous === 0) return null
  return Math.round(((current - previous) / previous) * 100)
}

/** The month with the most people present; null when nobody came. */
export function busiestMonth(months: DashboardMonth[]) {
  let best = -1
  months.forEach((month, index) => {
    if (month.present > (best === -1 ? 0 : months[best].present)) best = index
  })
  return best === -1 ? null : { month: months[best], index: best }
}

// ---------------------------------------------------------------------------
// Event readiness
// ---------------------------------------------------------------------------

export type ReadinessIssue = "no-volunteer" | "no-registrations"

/**
 * What still needs doing before an event: only events that take attendance
 * are checked, and a cancelled one needs nothing.
 */
export function readinessIssues(event: DashboardWeekEvent): ReadinessIssue[] {
  if (event.cancelled || !event.requires_attendance) return []
  const issues: ReadinessIssue[] = []
  if (event.volunteers === 0) issues.push("no-volunteer")
  if (event.registered === 0) issues.push("no-registrations")
  return issues
}

export type EventStatus = "ready" | "cancelled" | ReadinessIssue

/**
 * The pills an event card shows: Cancelled, its readiness issues, or Ready.
 * An event that takes no attendance gets no pill.
 */
export function eventStatuses(event: DashboardWeekEvent): EventStatus[] {
  if (event.cancelled) return ["cancelled"]
  if (!event.requires_attendance) return []
  const issues = readinessIssues(event)
  return issues.length > 0 ? issues : ["ready"]
}

/**
 * Status colours, reserved for state and always shown with an icon and a
 * word: ready (good), the readiness issues (warning) and cancelled.
 */
export const STATUS_STYLES: Record<
  EventStatus,
  { label: string; icon: string; className: string }
> = {
  ready: {
    label: "Ready",
    icon: "mingcute:check-circle-line",
    className: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  },
  "no-volunteer": {
    label: "No volunteer",
    icon: "mingcute:warning-line",
    className: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  "no-registrations": {
    label: "No registrations",
    icon: "mingcute:warning-line",
    className: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  cancelled: {
    label: "Cancelled",
    icon: "mingcute:close-circle-line",
    className: "bg-destructive/10 text-destructive ring-destructive/20",
  },
}

// ---------------------------------------------------------------------------
// Needs your attention
// ---------------------------------------------------------------------------

/**
 * urgent: due this week (amber); inbox: people waiting on a reply (brown);
 * housekeeping: tidy-ups with no deadline (beige).
 */
export type AttentionTone = "urgent" | "inbox" | "housekeeping"

export type AttentionLink = {
  key: string
  label: string
  meta?: string
  to: string
}

export type AttentionRow = {
  key: string
  icon: string
  tone: AttentionTone
  count: number
  /** The words after the count: "events this week have no volunteer". */
  title: string
  detail?: string
  /** Where the row itself leads, for rows without a list. */
  to?: string
  links?: AttentionLink[]
  /** Where "and N more" leads; without it the whole list is shown. */
  moreTo?: string
}

const INBOX_PATH = "/profile/feedback-inbox"

const ISSUE_ROWS: Record<
  ReadinessIssue,
  { icon: string; one: string; many: string }
> = {
  "no-volunteer": {
    icon: "mingcute:user-add-2-line",
    one: "event this week has no volunteer",
    many: "events this week have no volunteer",
  },
  "no-registrations": {
    icon: "mingcute:user-question-line",
    one: "event this week has no registrations",
    many: "events this week have no registrations",
  },
}

const words = (count: number, one: string, many: string) =>
  count === 1 ? one : many

/**
 * Everything waiting for the leader, most urgent first: this week's events,
 * forms closing, the inbox, then tidy-ups. Only rows with something to do.
 */
export function buildAttentionRows(
  attention: DashboardAttention,
  week: DashboardWeekEvent[],
  today: string
): AttentionRow[] {
  const rows: AttentionRow[] = []

  for (const issue of Object.keys(ISSUE_ROWS) as ReadinessIssue[]) {
    const events = week.filter((event) =>
      readinessIssues(event).includes(issue)
    )
    if (events.length === 0) continue
    const { icon, one, many } = ISSUE_ROWS[issue]
    rows.push({
      key: issue,
      icon,
      tone: "urgent",
      count: events.length,
      title: words(events.length, one, many),
      links: events.map((event) => {
        const day = dayHeading(event.date, today)
        return {
          key: event.id,
          label: event.name,
          meta: day.relative ?? day.date,
          to: eventPaths.event(event),
        }
      }),
      moreTo: eventPaths.list,
    })
  }

  const closing = attention.forms_closing
  if (closing.length > 0) {
    rows.push({
      key: "forms-closing",
      icon: "mingcute:time-line",
      tone: "urgent",
      count: closing.length,
      title: words(closing.length, "form closes soon", "forms close soon"),
      links: closing.map((form) => ({
        key: form.id,
        label: form.title,
        meta: `Closes ${closesIn(form.closes_at)} · ${plural(form.responses, "response")}`,
        to: formPaths.responses(form.ministry_id, form.id),
      })),
    })
  }

  const { feedback, feature_requests: requests } = attention
  if (feedback && feedback.waiting > 0) {
    rows.push({
      key: "feedback",
      icon: "mingcute:chat-3-line",
      tone: "inbox",
      count: feedback.waiting,
      title: "feedback awaiting a reply",
      detail: feedback.oldest_at
        ? `Oldest waiting ${waitingFor(feedback.oldest_at)}`
        : undefined,
      to: `${INBOX_PATH}?tab=feedback`,
    })
  }
  if (requests && requests.waiting > 0) {
    rows.push({
      key: "feature-requests",
      icon: "mingcute:send-plane-line",
      tone: "inbox",
      count: requests.waiting,
      title: words(
        requests.waiting,
        "feature request to review",
        "feature requests to review"
      ),
      detail: requests.oldest_at
        ? `Oldest waiting ${waitingFor(requests.oldest_at)}`
        : undefined,
      to: `${INBOX_PATH}?tab=feature_request`,
    })
  }

  const drafts = attention.stale_drafts
  if (drafts.length > 0) {
    rows.push({
      key: "stale-drafts",
      icon: "mingcute:edit-2-line",
      tone: "housekeeping",
      count: drafts.length,
      title: words(
        drafts.length,
        "draft form not published",
        "draft forms not published"
      ),
      links: drafts.map((form) => ({
        key: form.id,
        label: form.title,
        meta: `Last edited ${formatDistanceToNowStrict(new Date(form.updated_at), { addSuffix: true })}`,
        to: formPaths.edit(form.ministry_id, form.id),
      })),
    })
  }

  const ministries = attention.ministries_without_coordinator
  if (ministries && ministries.length > 0) {
    rows.push({
      key: "ministries-without-coordinator",
      icon: "mingcute:church-line",
      tone: "housekeeping",
      count: ministries.length,
      title: words(
        ministries.length,
        "ministry without a coordinator",
        "ministries without a coordinator"
      ),
      links: ministries.map((ministry) => ({
        key: ministry.id,
        label: ministry.name,
        to: `/ministries?ministryId=${ministry.id}`,
      })),
      moreTo: "/ministries",
    })
  }

  return rows
}

/** How many things are waiting, across every row. */
export const attentionTotal = (rows: AttentionRow[]) =>
  rows.reduce((total, row) => total + row.count, 0)

/** When the longest-waiting feedback or feature request came in. */
export function oldestWaiting(attention: DashboardAttention) {
  const dates = [attention.feedback, attention.feature_requests]
    .filter((item) => item && item.waiting > 0)
    .flatMap((item) => (item?.oldest_at ? [item.oldest_at] : []))
    .sort()
  return dates[0] ?? null
}

/** Scrolls a dashboard section into view, gently unless motion is reduced. */
export function scrollToSection(id: string) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  document.getElementById(id)?.scrollIntoView({
    behavior: reduce ? "auto" : "smooth",
    block: "start",
  })
}
