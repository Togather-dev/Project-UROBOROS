import { format, parseISO } from "date-fns"

export type MonthYear = { year: number; month: number }

/**
 * `profiles.birthday` is a `date` column kept at month precision, with the day
 * pinned to the 1st. Slicing the string keeps time zones out of it.
 */
export function toMonthYear(day: string): MonthYear {
  return { year: Number(day.slice(0, 4)), month: Number(day.slice(5, 7)) }
}

export function toBirthdayKey({ year, month }: MonthYear) {
  return `${year}-${String(month).padStart(2, "0")}-01`
}

/** "August 2000". */
export function formatBirthMonth(day: string) {
  return format(parseISO(day), "MMMM yyyy")
}

/** Where the picker opens when nothing is set yet: 30 years ago. */
export function defaultBirthMonth(now = new Date()): MonthYear {
  return { year: now.getFullYear() - 30, month: 1 }
}

/** A birth month can't be in the future. */
export function isFutureMonth({ year, month }: MonthYear, now = new Date()) {
  const thisYear = now.getFullYear()
  return year > thisYear || (year === thisYear && month > now.getMonth() + 1)
}
