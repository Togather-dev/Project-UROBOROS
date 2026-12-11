import type {
  getEvent,
  getEventCategories,
  getEvents,
  getEventSeries,
  getVolunteerCandidates,
  previewEventSeriesUpdate,
} from "@/features/events/services/events.service"
import type { RecurrenceValue } from "@/features/events/schemas/event.schema"
import type { Database } from "@/types/database"

// Derived from what the queries return, so they follow the select strings.
export type EventItem = Awaited<ReturnType<typeof getEvents>>[number]
export type EventDetail = NonNullable<Awaited<ReturnType<typeof getEvent>>>
export type EventCategory = Awaited<
  ReturnType<typeof getEventCategories>
>[number]
export type VolunteerCandidate = Awaited<
  ReturnType<typeof getVolunteerCandidates>
>[number]
export type EventSeries = NonNullable<
  Awaited<ReturnType<typeof getEventSeries>>
>

/** The agenda's filter, kept in `?filter=`. */
export type EventFilter = "all" | "ministries" | "created" | "assigned"

/** The repeat rule as the series RPCs take it. */
export type RecurrenceJson = {
  frequency: RecurrenceValue["frequency"]
  weekday: number | null
  week_of_month: number | null
  end_date: string | null
  occurrence_count: number | null
}

/**
 * One row per upcoming event a series edit would touch. `action` is update,
 * move, create, remove, blocked, skipped or unchanged.
 */
export type SeriesPreviewRow = Awaited<
  ReturnType<typeof previewEventSeriesUpdate>
>[number]

/** Only the shared fields that differ from the series; omitted = unchanged. */
export type SeriesChanges = {
  name?: string
  description?: string | null
  category?: string
  visibility?: "public" | "private"
  ministry_id?: string | null
  time?: string | null
  image_url?: string
  requires_attendance?: boolean
}

export type SeriesUpdateInput = {
  seriesId: string
  changes: SeriesChanges
  /** Null leaves the schedule alone. */
  recurrence: RecurrenceJson | null
  /** Also overwrite fields that single events changed on their own. */
  overwriteCustomized: boolean
}

// ---------------------------------------------------------------------------
// Check-in codes
// ---------------------------------------------------------------------------

type Functions = Database["public"]["Functions"]
// Supabase types every column of a `returns table` RPC as non-null, even the
// ones the function leaves null, so those are widened here.
type Nullable<T, K extends keyof T> = Omit<T, K> & { [P in K]: T[P] | null }

export type QrType = "static" | "dynamic"

export type EventQrStatus = Nullable<
  Functions["get_event_qr_status"]["Returns"][number],
  | "qr_role"
  | "dynamic_session_id"
  | "dynamic_created_at"
  | "dynamic_expires_at"
  | "static_session_id"
  | "static_created_at"
>

export type EventQrSession = Nullable<
  Functions["start_event_qr_session"]["Returns"][number],
  "session_expires_at"
>

/** `token_expires_at` is null for a printable code, which never changes. */
export type EventQrToken = Nullable<
  Functions["issue_event_qr_token"]["Returns"][number],
  "token_expires_at"
>
