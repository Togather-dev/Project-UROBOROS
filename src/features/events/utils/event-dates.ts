import { addDays, endOfMonth, format, parse } from "date-fns"

/**
 * Event dates and times are Europe/London wall-clock values (`events.date` is
 * a `date`, `events.time` a `time`). "Today", "past" and "event day" follow
 * London, as the server does, not the browser's zone.
 */
const PARISH_TIME_ZONE = "Europe/London"

const londonParts = (date: Date) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: PARISH_TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value])
  ) as Record<"year" | "month" | "day" | "hour" | "minute" | "second", string>

/** Today in London as "yyyy-MM-dd", the shape of `events.date`. */
export function londonToday(now = new Date()) {
  const { year, month, day } = londonParts(now)
  return `${year}-${month}-${day}`
}

/** The time in London as "HH:mm:ss", the shape of `events.time`. */
export function londonClock(now = new Date()) {
  const { hour, minute, second } = londonParts(now)
  return `${hour}:${minute}:${second}`
}

/** "yyyy-MM-dd" for a calendar date picked in the browser. */
export const toDateKey = (date: Date) => format(date, "yyyy-MM-dd")

/** A "yyyy-MM-dd" key as a local Date at midnight, for display and pickers. */
export const parseDateKey = (key: string) =>
  parse(key, "yyyy-MM-dd", new Date())

/** "Thursday 24 December 2026". */
export const formatLongDate = (key: string) =>
  format(parseDateKey(key), "EEEE d MMMM yyyy")

/** "24 Dec 2026". */
export const formatShortDate = (key: string) =>
  format(parseDateKey(key), "d MMM yyyy")

/** "7:00 PM" from "19:00:00"; null when the event has no time. */
export function formatEventTime(time: string | null | undefined) {
  if (!time) return null
  return format(parse(time.slice(0, 5), "HH:mm", new Date()), "h:mm a")
}

/** "7:00" and "PM" apart, for the agenda's time column; null without a time. */
export function splitEventTime(time: string | null | undefined) {
  const label = formatEventTime(time)
  if (!label) return null
  const [clock, meridiem] = label.split(" ")
  return { clock, meridiem }
}

/**
 * A day heading for the agenda: "Today", "Tomorrow" or the weekday, with
 * the date ("Friday 11 December").
 */
export function dayHeading(key: string, today = londonToday()) {
  const date = parseDateKey(key)
  const tomorrow = toDateKey(addDays(parseDateKey(today), 1))
  const relative =
    key === today ? "Today" : key === tomorrow ? "Tomorrow" : null
  return {
    relative,
    date: format(date, "EEEE d MMMM"),
    isPast: key < today,
    isToday: key === today,
  }
}

/** Events in date order, gathered under their day. */
export function groupEventsByDay<T extends { date: string }>(events: T[]) {
  const days: { date: string; events: T[] }[] = []
  for (const event of events) {
    const last = days.at(-1)
    if (last?.date === event.date) last.events.push(event)
    else days.push({ date: event.date, events: [event] })
  }
  return days
}

/** True once the event's day is over; an event today is still upcoming. */
export const isEventPast = (event: { date: string }) =>
  event.date < londonToday()

export const isEventToday = (event: { date: string }) =>
  event.date === londonToday()

/**
 * Whether the event has begun, as `private.event_start_at` decides it: the
 * start time in London, or midnight when there's no time. Cancelling is only
 * allowed before this.
 */
export function hasEventStarted(event: { date: string; time: string | null }) {
  const today = londonToday()
  if (event.date !== today) return event.date < today
  return (event.time ?? "00:00:00") <= londonClock()
}

// ---------------------------------------------------------------------------
// The month shown by the agenda, kept in `?month=yyyy-MM`.
// ---------------------------------------------------------------------------

export type MonthPeriod = { year: number; month: number }

export function currentPeriod(): MonthPeriod {
  const [year, month] = londonToday().split("-").map(Number)
  return { year, month }
}

export function parseMonthParam(value: string | null): MonthPeriod {
  const match = value ? /^(\d{4})-(\d{2})$/.exec(value) : null
  if (!match) return currentPeriod()
  const month = Number(match[2])
  if (month < 1 || month > 12) return currentPeriod()
  return { year: Number(match[1]), month }
}

export const toMonthParam = ({ year, month }: MonthPeriod) =>
  `${year}-${String(month).padStart(2, "0")}`

/** First and last day of the month as "yyyy-MM-dd". */
export function periodRange({ year, month }: MonthPeriod) {
  const start = new Date(year, month - 1, 1)
  return { from: toDateKey(start), to: toDateKey(endOfMonth(start)) }
}

/** "December 2026". */
export const formatPeriod = ({ year, month }: MonthPeriod) =>
  format(new Date(year, month - 1, 1), "MMMM yyyy")

/** Years the month picker offers: five back, two ahead (as v2). */
export function periodYears() {
  const { year } = currentPeriod()
  return Array.from({ length: 8 }, (_, i) => year - 5 + i)
}
