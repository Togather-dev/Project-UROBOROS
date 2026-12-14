/**
 * `get_dashboard_summary` returns one jsonb value, which the generated types
 * leave as `Json`, so its shape is declared here.
 *
 * Counts cover the caller's scope: the whole parish for holders of
 * `events.manage_all_attendance`, otherwise the ministries they coordinate
 * plus the events they created.
 */

export type DashboardMinistry = { id: string; name: string }

export type DashboardScope = {
  /** True when the caller sees every event in the parish. */
  parish: boolean
  /** The ministries the caller coordinates, by name. */
  ministries: DashboardMinistry[]
}

/** One event from today to six days ahead. */
export type DashboardWeekEvent = {
  id: string
  name: string
  /** "yyyy-MM-dd", a London date. */
  date: string
  /** "HH:mm:ss", or null for an event without a time. */
  time: string | null
  cancelled: boolean
  requires_attendance: boolean
  registered: number
  volunteers: number
}

/** Feedback or feature requests that are pending or under review. */
export type DashboardWaiting = {
  waiting: number
  /** When the oldest of them came in; null when none are waiting. */
  oldest_at: string | null
}

export type DashboardClosingForm = {
  id: string
  ministry_id: string
  title: string
  closes_at: string
  responses: number
}

export type DashboardDraftForm = {
  id: string
  ministry_id: string
  title: string
  updated_at: string
}

export type DashboardAttention = {
  /** Null without `administration.manage_feedback`. */
  feedback: DashboardWaiting | null
  /** Null without `administration.manage_feedback`. */
  feature_requests: DashboardWaiting | null
  /** Open forms closing within three days, soonest first. */
  forms_closing: DashboardClosingForm[]
  /** Drafts untouched for over a week, oldest first. */
  stale_drafts: DashboardDraftForm[]
  /** Null without `ministries.manage`. */
  ministries_without_coordinator: DashboardMinistry[] | null
}

/** What came in during the last 24 hours. */
export type DashboardSinceYesterday = {
  registrations: number
  form_responses: number
  /** Feedback plus feature requests; null without `manage_feedback`. */
  feedback: number | null
  group_joins: number
}

export type DashboardMonth = {
  /** "yyyy-MM" */
  month: string
  registered: number
  present: number
}

/** Attendance figures. Cancelled events are left out. */
export type DashboardPulse = {
  registered_this_week: number
  present_30d: number
  present_prev_30d: number
  /** The last 90 days, today excluded. */
  registered_90d: number
  present_90d: number
  /** Six months, oldest first; the last one is the current month so far. */
  months: DashboardMonth[]
}

export type DashboardSummary = {
  generated_at: string
  /** Today in London, "yyyy-MM-dd". */
  today: string
  scope: DashboardScope
  /** Today and the next six days, cancelled events included. */
  week: DashboardWeekEvent[]
  attention: DashboardAttention
  since_yesterday: DashboardSinceYesterday
  pulse: DashboardPulse
}
