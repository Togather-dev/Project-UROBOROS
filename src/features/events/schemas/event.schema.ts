import { z } from "zod"

import { londonToday } from "@/features/events/utils/event-dates"

/**
 * A repeat rule, as v2's `recurrenceSchema`. `weekday` is ISO (1 = Monday …
 * 7 = Sunday), used by weekly rules and monthly "nth weekday" rules;
 * `week_of_month` is 1–4 or -1 for the last, and null on a monthly rule means
 * "same date each month". The server checks the rule again and caps a series
 * at 366 events.
 */
export const recurrenceSchema = z
  .object({
    frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
    weekday: z.number().int().min(1).max(7).nullable(),
    week_of_month: z.number().int().nullable(),
    end_mode: z.enum(["date", "count"]),
    /** "yyyy-MM-dd". */
    end_date: z.string(),
    occurrence_count: z.number().int().nullable(),
  })
  .superRefine((rule, ctx) => {
    if (rule.frequency === "weekly" && rule.weekday === null) {
      ctx.addIssue({
        code: "custom",
        message: "Choose a day of the week",
        path: ["weekday"],
      })
    }
    if (rule.end_mode === "date" && !rule.end_date) {
      ctx.addIssue({
        code: "custom",
        message: "Choose an end date",
        path: ["end_date"],
      })
    }
    if (rule.end_mode === "count") {
      const count = rule.occurrence_count
      if (count === null || count < 1) {
        ctx.addIssue({
          code: "custom",
          message: "Enter how many events",
          path: ["occurrence_count"],
        })
      } else if (count > 366) {
        ctx.addIssue({
          code: "custom",
          message: "A series can have at most 366 events",
          path: ["occurrence_count"],
        })
      }
    }
  })

export type RecurrenceValue = z.infer<typeof recurrenceSchema>

const eventFormObject = z.object({
  name: z.string().trim().min(1, "Event name is required"),
  description: z.string(),
  category: z.string().min(1, "Category is required"),
  visibility: z.enum(["public", "private"]),
  ministry_id: z.string(),
  /** v2's "Requires time and volunteer" (`events.requires_attendance`). */
  has_time: z.boolean(),
  /** "HH:mm" from a time input; empty when there's no time. */
  time: z.string(),
  /** "yyyy-MM-dd"; empty until picked. */
  date: z.string(),
  volunteers: z.array(z.string()),
  /** Null: the event doesn't repeat. */
  recurrence: recurrenceSchema.nullable(),
})

export type EventFormValues = z.infer<typeof eventFormObject>

export type EventFormMode =
  /** A new event or series. */
  | { kind: "create" }
  /** One existing event (or one occurrence of a series). */
  | { kind: "edit"; savedDate: string }
  /** Every upcoming event of a series; the start date can't change. */
  | { kind: "series" }

/**
 * v2's `createEventSchema` / `seriesFormSchema`, with one fix: editing an
 * event only checks the date against today when the date was changed, so a
 * past event can still be corrected.
 */
export function eventFormSchema(mode: EventFormMode) {
  return eventFormObject.superRefine((values, ctx) => {
    if (!values.date) {
      ctx.addIssue({
        code: "custom",
        message: "Event date is required",
        path: ["date"],
      })
    } else if (
      mode.kind !== "series" &&
      !(mode.kind === "edit" && values.date === mode.savedDate) &&
      values.date < londonToday()
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Event date must be today or in the future",
        path: ["date"],
      })
    }

    if (values.visibility === "private" && !values.ministry_id) {
      ctx.addIssue({
        code: "custom",
        message: "Ministry is required for private events",
        path: ["ministry_id"],
      })
    }

    if (values.has_time && !values.time) {
      ctx.addIssue({
        code: "custom",
        message: "Event time is required",
        path: ["time"],
      })
    }

    if (mode.kind === "series" && !values.recurrence) {
      ctx.addIssue({
        code: "custom",
        message: "Repeat settings are required",
        path: ["recurrence"],
      })
    }

    const rule = values.recurrence
    if (
      rule?.end_mode === "date" &&
      rule.end_date &&
      values.date &&
      rule.end_date < values.date
    ) {
      ctx.addIssue({
        code: "custom",
        message: "The end date must be on or after the start date",
        path: ["recurrence", "end_date"],
      })
    }
  })
}

export const EMPTY_EVENT_FORM: EventFormValues = {
  name: "",
  description: "",
  category: "",
  visibility: "public",
  ministry_id: "",
  has_time: true,
  time: "",
  date: "",
  volunteers: [],
  recurrence: null,
}

/** UK mobile, as v2's manual record form. */
export const UK_MOBILE = /^(?:\+44|0)7\d{9}$/

/** One person typed in by hand on the attendance tab. */
export const manualPersonSchema = z.object({
  type: z.enum(["parents", "children"]),
  name: z.string().trim().min(1, "Enter a name"),
  mobile: z
    .string()
    .transform((value) => value.replace(/\s+/g, ""))
    .refine((value) => value === "" || UK_MOBILE.test(value), {
      message: "Enter a UK mobile, e.g. 07123 456789",
    }),
})

export const manualPeopleSchema = z.object({
  people: z.array(manualPersonSchema).min(1, "Add at least one person"),
})

export type ManualPeopleInput = z.input<typeof manualPeopleSchema>
export type ManualPeopleValues = z.output<typeof manualPeopleSchema>
