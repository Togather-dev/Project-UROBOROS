import type { ReactNode } from "react"
import { Icon } from "@iconify/react"
import { format, getISODay } from "date-fns"

import { FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DateField } from "@/features/events/components/date-field"
import {
  FIELD_INPUT,
  FIELD_SELECT,
} from "@/features/events/components/form-field-styles"
import type { RecurrenceValue } from "@/features/events/schemas/event.schema"
import { parseDateKey } from "@/features/events/utils/event-dates"
import {
  defaultRecurrence,
  describeRecurrence,
  FREQUENCY_LABELS,
  weekOfMonthOf,
  WEEKDAYS,
  WEEKS_OF_MONTH,
} from "@/features/events/utils/event.utils"
import { cn } from "@/lib/utils"

const NONE = "none"

const FREQUENCY_ITEMS = [
  { value: NONE, label: "Does not repeat" },
  ...Object.entries(FREQUENCY_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
]

const WEEKDAY_ITEMS = WEEKDAYS.map((label, index) => ({
  value: String(index + 1),
  label,
}))

const WEEK_ITEMS = WEEKS_OF_MONTH.map((week) => ({
  value: String(week.value),
  label: week.label,
}))

interface RepeatFieldProps {
  value: RecurrenceValue | null
  onChange: (value: RecurrenceValue | null) => void
  /** The first event's date, "yyyy-MM-dd": anchors the rule. */
  startDate: string
  /** A series must repeat, so "Does not repeat" isn't offered. */
  required?: boolean
  disabled?: boolean
  errors?: Partial<Record<keyof RecurrenceValue | "root", string>>
}

/**
 * v2's "Repeat": how often, on which day, and when it ends, restated as one
 * sentence so the organiser can check it at a glance.
 */
export function RepeatField({
  value,
  onChange,
  startDate,
  required,
  disabled,
  errors = {},
}: RepeatFieldProps) {
  const set = (change: Partial<RecurrenceValue>) =>
    value && onChange({ ...value, ...change })
  const items = required
    ? FREQUENCY_ITEMS.filter((item) => item.value !== NONE)
    : FREQUENCY_ITEMS
  const anchor = startDate ? parseDateKey(startDate) : null
  const dayOfMonth = anchor ? format(anchor, "do") : null

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor="event-repeat">Repeat</FieldLabel>
        <Select
          items={items}
          value={value?.frequency ?? NONE}
          disabled={disabled}
          onValueChange={(next) => {
            if (!next || next === NONE) onChange(null)
            else
              onChange(
                defaultRecurrence(
                  next as RecurrenceValue["frequency"],
                  startDate,
                  value
                )
              )
          }}
        >
          <SelectTrigger
            id="event-repeat"
            className={cn(FIELD_SELECT, "sm:max-w-xs")}
            aria-invalid={Boolean(errors.root)}
          >
            <Icon
              icon="mingcute:repeat-line"
              className="text-muted-foreground"
            />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        {errors.root && <FieldError>{errors.root}</FieldError>}
      </div>

      {value && (
        <div className="overflow-hidden rounded-xl border border-brand-outline">
          <div className="flex flex-col divide-y divide-brand-outline">
            {value.frequency === "weekly" && (
              <Group title="Repeats on" error={errors.weekday}>
                <div
                  role="radiogroup"
                  aria-label="Day of the week"
                  className="grid grid-cols-7 gap-1.5"
                >
                  {WEEKDAYS.map((day, index) => {
                    const selected = value.weekday === index + 1
                    return (
                      <button
                        key={day}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={day}
                        disabled={disabled}
                        onClick={() => set({ weekday: index + 1 })}
                        className={cn(
                          "h-10 rounded-lg border border-brand-outline bg-white text-sm font-medium text-primary transition-colors outline-none hover:bg-brand-surface focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
                          selected &&
                            "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                        )}
                      >
                        <span className="sm:hidden">{day.slice(0, 1)}</span>
                        <span className="hidden sm:inline">
                          {day.slice(0, 3)}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </Group>
            )}

            {value.frequency === "monthly" && (
              <Group title="Repeats on">
                <RadioGroup
                  value={value.week_of_month === null ? "date" : "weekday"}
                  disabled={disabled}
                  onValueChange={(mode) => {
                    if (mode === "date") {
                      set({ week_of_month: null, weekday: null })
                      return
                    }
                    const day = anchor ?? new Date()
                    set({
                      week_of_month: weekOfMonthOf(day),
                      weekday: getISODay(day),
                    })
                  }}
                  className="grid gap-2 sm:grid-cols-2"
                >
                  <Choice
                    value="date"
                    title="Same date each month"
                    description={
                      dayOfMonth
                        ? `On the ${dayOfMonth}. Dates after the 28th fall on the last day of shorter months.`
                        : "Dates after the 28th fall on the last day of shorter months."
                    }
                  />
                  <Choice
                    value="weekday"
                    title="Same weekday each month"
                    description="For example, the first Sunday of every month."
                  />
                </RadioGroup>
                {value.week_of_month !== null && (
                  <div className="grid gap-3 pt-3 sm:grid-cols-2">
                    <LabelledSelect
                      label="Which week"
                      items={WEEK_ITEMS}
                      value={String(value.week_of_month)}
                      disabled={disabled}
                      onChange={(next) => set({ week_of_month: Number(next) })}
                    />
                    <LabelledSelect
                      label="Which day"
                      items={WEEKDAY_ITEMS}
                      value={String(value.weekday ?? 1)}
                      disabled={disabled}
                      onChange={(next) => set({ weekday: Number(next) })}
                    />
                  </div>
                )}
              </Group>
            )}

            <Group
              title="Ends"
              error={errors.occurrence_count ?? errors.end_date}
            >
              <RadioGroup
                value={value.end_mode}
                disabled={disabled}
                onValueChange={(mode) =>
                  set({ end_mode: mode as RecurrenceValue["end_mode"] })
                }
                className="grid gap-2 sm:grid-cols-2"
              >
                <Choice value="count" title="After a number of events">
                  <div className="flex items-center gap-2 pt-2">
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={366}
                      aria-label="Number of events"
                      className={cn(FIELD_INPUT, "w-24")}
                      disabled={disabled || value.end_mode !== "count"}
                      value={value.occurrence_count ?? ""}
                      aria-invalid={Boolean(errors.occurrence_count)}
                      onChange={(e) =>
                        set({
                          occurrence_count:
                            e.target.value === ""
                              ? null
                              : Number(e.target.value),
                        })
                      }
                    />
                    <span className="text-sm text-muted-foreground">
                      events
                    </span>
                  </div>
                </Choice>
                <Choice value="date" title="On a date">
                  <div className="pt-2">
                    <DateField
                      value={value.end_date}
                      onChange={(next) => set({ end_date: next })}
                      min={startDate || undefined}
                      disabled={disabled || value.end_mode !== "date"}
                      invalid={Boolean(errors.end_date)}
                      placeholder="Select Date"
                      className={FIELD_INPUT}
                    />
                  </div>
                </Choice>
              </RadioGroup>
            </Group>
          </div>

          <p className="flex items-center gap-2 border-t border-brand-outline bg-brand-surface px-4 py-3 text-sm font-medium text-primary">
            <Icon icon="mingcute:calendar-2-line" className="size-4 shrink-0" />
            {describeRecurrence(value)}
          </p>
        </div>
      )}
    </div>
  )
}

function Group({
  title,
  error,
  children,
}: {
  title: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2.5 px-4 py-4">
      <p className="text-xs font-semibold text-muted-foreground">{title}</p>
      {children}
      {error && <FieldError className="text-xs">{error}</FieldError>}
    </div>
  )
}

/** A radio option as a bordered card, with room for an input under it. */
function Choice({
  value,
  title,
  description,
  children,
}: {
  value: string
  title: string
  description?: string
  children?: ReactNode
}) {
  return (
    <div className="rounded-lg border border-brand-outline bg-white p-3 transition-colors has-data-checked:border-primary/40 has-data-checked:bg-brand-tint/60">
      <label className="flex cursor-pointer items-start gap-2.5">
        <RadioGroupItem value={value} className="mt-0.5" />
        <span className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-primary">{title}</span>
          {description && (
            <span className="text-xs text-muted-foreground">{description}</span>
          )}
        </span>
      </label>
      {children && <div className="pl-6.5">{children}</div>}
    </div>
  )
}

function LabelledSelect({
  label,
  items,
  value,
  onChange,
  disabled,
}: {
  label: string
  items: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <Select
        items={items}
        value={value}
        disabled={disabled}
        onValueChange={(next) => next && onChange(next)}
      >
        <SelectTrigger aria-label={label} className={FIELD_SELECT}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}
