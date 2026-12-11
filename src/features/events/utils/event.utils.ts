import { getDate, getISODay } from "date-fns"

import type {
  EventFormValues,
  RecurrenceValue,
} from "@/features/events/schemas/event.schema"
import type {
  EventFilter,
  EventItem,
  EventSeries,
  RecurrenceJson,
  SeriesChanges,
  SeriesPreviewRow,
} from "@/features/events/types/event.types"
import {
  formatEventTime,
  formatShortDate,
  parseDateKey,
} from "@/features/events/utils/event-dates"
import { getPublicUrl } from "@/lib/storage"

// ---------------------------------------------------------------------------
// Banners
// ---------------------------------------------------------------------------

/**
 * The stock banners, shared with the mobile app: one per part of the day.
 * `path` is what's stored in `events.image_url`.
 */
export const DEFAULT_EVENT_IMAGES = [
  "5AM to 1_59PM Event.png",
  "2PM to 5_59PM Event.png",
  "6PM to 4_59AM Event.png",
].map((file) => {
  const path = `event_images/${file}`
  return { path, url: getPublicUrl(path) }
})

/**
 * The stock banner for an event's time of day: morning 05:00–13:59,
 * afternoon 14:00–17:59, evening otherwise. No time counts as morning.
 */
export function defaultImageFor(time: string | null | undefined) {
  const hour = time ? Number(time.slice(0, 2)) : 9
  if (hour >= 5 && hour < 14) return DEFAULT_EVENT_IMAGES[0]
  if (hour >= 14 && hour < 18) return DEFAULT_EVENT_IMAGES[1]
  return DEFAULT_EVENT_IMAGES[2]
}

/** The event's own banner, or the stock one for its time of day. */
export function eventImageUrl(event: {
  image_url: string | null
  time: string | null
}) {
  if (!event.image_url) return defaultImageFor(event.time).url
  return event.image_url.includes("://")
    ? event.image_url
    : getPublicUrl(event.image_url)
}

// ---------------------------------------------------------------------------
// The agenda
// ---------------------------------------------------------------------------

export const FILTER_LABELS: Record<EventFilter, string> = {
  all: "All Events",
  ministries: "My Ministries",
  created: "Created by Me",
  assigned: "Assigned to Me",
}

export const isEventFilter = (value: string | null): value is EventFilter =>
  value !== null && value in FILTER_LABELS

/** Matches the agenda search against the name, description, ministry and category. */
export function matchesEventSearch(event: EventItem, query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return [
    event.name,
    event.description,
    event.category,
    event.ministry?.ministry_name ?? "Parish",
  ].some((text) => text?.toLowerCase().includes(needle))
}

/** "Sunday Mass, 7:00 PM", or just the name when the event has no time. */
export function eventTitle(event: { name: string; time: string | null }) {
  const time = formatEventTime(event.time)
  return time ? `${event.name}, ${time}` : event.name
}

export const isCancelled = (event: { cancelled_at: string | null }) =>
  Boolean(event.cancelled_at)

// ---------------------------------------------------------------------------
// Repeat rules
// ---------------------------------------------------------------------------

/** ISO weekday names: index 0 = Monday … 6 = Sunday (`weekday` 1–7). */
export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const

export const WEEKS_OF_MONTH = [
  { value: 1, label: "First" },
  { value: 2, label: "Second" },
  { value: 3, label: "Third" },
  { value: 4, label: "Fourth" },
  { value: -1, label: "Last" },
] as const

export const FREQUENCY_LABELS: Record<RecurrenceValue["frequency"], string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
}

/** Which weekday-of-the-month a date is: 1–4, or -1 for the fifth. */
export function weekOfMonthOf(date: Date) {
  const week = Math.ceil(getDate(date) / 7)
  return week > 4 ? -1 : week
}

/** A starting rule for `frequency`, anchored on the first event's date. */
export function defaultRecurrence(
  frequency: RecurrenceValue["frequency"],
  dateKey: string,
  previous?: RecurrenceValue | null
): RecurrenceValue {
  const anchor = dateKey ? parseDateKey(dateKey) : new Date()
  return {
    frequency,
    weekday: frequency === "weekly" ? getISODay(anchor) : null,
    week_of_month: null,
    end_mode: previous?.end_mode ?? "count",
    end_date: previous?.end_date ?? "",
    occurrence_count: previous?.occurrence_count ?? 8,
  }
}

/** The rule in plain words, e.g. "Every week on Sunday, 8 events". */
export function describeRecurrence(rule: RecurrenceValue) {
  let every: string
  switch (rule.frequency) {
    case "daily":
      every = "Every day"
      break
    case "weekly":
      every = `Every week on ${WEEKDAYS[(rule.weekday ?? 1) - 1]}`
      break
    case "monthly": {
      const week = WEEKS_OF_MONTH.find(
        (option) => option.value === rule.week_of_month
      )
      every =
        week && rule.weekday
          ? `Every month on the ${week.label.toLowerCase()} ${WEEKDAYS[rule.weekday - 1]}`
          : "Every month on the same date"
      break
    }
    case "yearly":
      every = "Every year"
      break
  }

  const end =
    rule.end_mode === "date"
      ? rule.end_date
        ? `until ${formatShortDate(rule.end_date)}`
        : ""
      : rule.occurrence_count
        ? `${rule.occurrence_count} ${rule.occurrence_count === 1 ? "event" : "events"}`
        : ""

  return end ? `${every}, ${end}` : every
}

/** The rule as the RPCs take it; fields that don't apply are null. */
export function toRecurrenceJson(rule: RecurrenceValue): RecurrenceJson {
  return {
    frequency: rule.frequency,
    weekday:
      rule.frequency === "weekly" || rule.frequency === "monthly"
        ? rule.weekday
        : null,
    week_of_month: rule.frequency === "monthly" ? rule.week_of_month : null,
    end_date: rule.end_mode === "date" && rule.end_date ? rule.end_date : null,
    occurrence_count: rule.end_mode === "count" ? rule.occurrence_count : null,
  }
}

export function recurrenceFromSeries(series: EventSeries): RecurrenceValue {
  return {
    frequency: series.frequency,
    weekday: series.weekday,
    week_of_month: series.week_of_month,
    end_mode: series.end_date ? "date" : "count",
    end_date: series.end_date ?? "",
    occurrence_count: series.occurrence_count,
  }
}

export const isSameRecurrence = (a: RecurrenceValue, b: RecurrenceValue) =>
  JSON.stringify(toRecurrenceJson(a)) === JSON.stringify(toRecurrenceJson(b))

// ---------------------------------------------------------------------------
// Form values <-> rows
// ---------------------------------------------------------------------------

/** "HH:mm:ss" for the database, or null. */
export const toDbTime = (values: Pick<EventFormValues, "has_time" | "time">) =>
  values.has_time && values.time ? `${values.time.slice(0, 5)}:00` : null

export function toEventFields(values: EventFormValues) {
  return {
    name: values.name.trim(),
    description: values.description.trim() || null,
    category: values.category,
    visibility: values.visibility,
    ministry_id:
      values.visibility === "private" ? values.ministry_id || null : null,
    requires_attendance: values.has_time,
    date: values.date,
    time: toDbTime(values),
  }
}

export function eventToFormValues(
  event: Pick<
    EventItem,
    | "name"
    | "description"
    | "category"
    | "visibility"
    | "ministry_id"
    | "requires_attendance"
    | "time"
    | "date"
  >,
  volunteers: string[]
): EventFormValues {
  return {
    name: event.name,
    description: event.description ?? "",
    category: event.category ?? "",
    visibility: event.visibility ?? "public",
    ministry_id: event.ministry_id ?? "",
    has_time: event.requires_attendance ?? false,
    time: event.time?.slice(0, 5) ?? "",
    date: event.date,
    volunteers,
    recurrence: null,
  }
}

export function seriesToFormValues(series: EventSeries): EventFormValues {
  return {
    name: series.name,
    description: series.description ?? "",
    category: series.category ?? "",
    visibility: series.visibility,
    ministry_id: series.ministry_id ?? "",
    has_time: series.requires_attendance,
    time: series.event_time?.slice(0, 5) ?? "",
    date: series.start_date,
    volunteers: [],
    recurrence: recurrenceFromSeries(series),
  }
}

/**
 * The shared fields that differ from the stored series. `imagePath` is the
 * chosen banner's path (a placeholder while a new upload is only previewed).
 */
export function buildSeriesChanges(
  values: EventFormValues,
  series: EventSeries,
  imagePath: string
): SeriesChanges {
  const changes: SeriesChanges = {}
  const fields = toEventFields(values)

  if (fields.name !== series.name) changes.name = fields.name
  if (fields.description !== (series.description ?? null)) {
    changes.description = fields.description
  }
  if (fields.category !== (series.category ?? "")) {
    changes.category = fields.category
  }
  // Who can see it is one change: visibility together with its ministry.
  if (
    fields.visibility !== series.visibility ||
    fields.ministry_id !== series.ministry_id
  ) {
    changes.visibility = fields.visibility
    changes.ministry_id = fields.ministry_id
  }
  if (fields.time !== series.event_time) changes.time = fields.time
  if (imagePath !== (series.image_url ?? "")) changes.image_url = imagePath
  if (fields.requires_attendance !== series.requires_attendance) {
    changes.requires_attendance = fields.requires_attendance
  }
  return changes
}

export const SERIES_ACTION_LABELS: Record<string, string> = {
  update: "Updated",
  move: "Moved",
  create: "New",
  remove: "Removed",
  blocked: "Needs review",
  skipped: "Skipped",
  unchanged: "Kept",
}

/** Headline numbers for the review step. */
export function summarizeSeriesPreview(rows: SeriesPreviewRow[]) {
  const count = (action: string) =>
    rows.filter((row) => row.action === action).length
  const touched = rows
    .filter((row) =>
      ["update", "move", "create", "remove"].includes(row.action)
    )
    .map((row) => row.new_date ?? row.event_date)
    .filter((date): date is string => Boolean(date))
    .sort()

  return {
    updated: count("update"),
    moved: count("move"),
    created: count("create"),
    removed: count("remove"),
    blocked: count("blocked"),
    skipped: count("skipped"),
    customized: rows.filter((row) => row.customized_fields?.length > 0).length,
    withRecords: rows.filter(
      (row) =>
        (row.action === "update" || row.action === "move") &&
        (row.has_registrations || row.has_attendance || row.has_volunteers)
    ).length,
    earliest: touched[0],
    latest: touched.at(-1),
  }
}

// ---------------------------------------------------------------------------
// Check-in codes
// ---------------------------------------------------------------------------

/**
 * How long an on-screen code has left. Both times come from the server in
 * one response, so a wrong device clock can't stretch a code's life; the
 * device clock only measures how long ago the response arrived.
 */
export function qrMsLeft(
  expiresAt: string | null,
  serverNow: string,
  receivedAt: number,
  now: number
) {
  if (!expiresAt) return 0
  const lifetime = Date.parse(expiresAt) - Date.parse(serverNow)
  return lifetime - (now - receivedAt)
}

/** "Sunday Mass QR.png", without characters a file system rejects. */
export function qrImageFileName(eventName: string) {
  const title = Array.from(
    eventName
      .replace(/[\\/:*?"<>|]/g, "")
      .replace(/\s+/g, " ")
      .trim()
  )
    .slice(0, 60)
    .join("")
    .trim()
  return `${title || "Event"} QR.png`
}

const QR_ERRORS = {
  qr_not_configured: "Check-in codes aren't set up yet. Contact an admin.",
  qr_too_early: "Check-in codes open on the day of the event.",
  qr_too_late: "This event has already taken place.",
  qr_revoked: "This check-in session has ended. Open the code again.",
} as const

/**
 * Copy for a failed check-in code call. The RPCs raise P0001 with a hint,
 * and 42501 when the user can't show codes for the event.
 */
export function qrErrorMessage(error: unknown) {
  const { hint, code, message } = (error ?? {}) as {
    hint?: string
    code?: string
    message?: string
  }
  if (hint && hint in QR_ERRORS)
    return QR_ERRORS[hint as keyof typeof QR_ERRORS]
  if (code === "42501") {
    return "You can't show check-in codes for this event."
  }
  return message || "Couldn't load the check-in code. Try again."
}
