import { useState } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  formatLongDate,
  parseDateKey,
  periodYears,
  toDateKey,
} from "@/features/events/utils/event-dates"
import { cn } from "@/lib/utils"

interface DateFieldProps {
  id?: string
  /** "yyyy-MM-dd", or empty. */
  value: string
  onChange: (value: string) => void
  /** Earliest pickable day, "yyyy-MM-dd". */
  min?: string
  disabled?: boolean
  invalid?: boolean
  placeholder?: string
  className?: string
}

/** A date as "Thursday 24 December 2026", picked from a calendar. */
export function DateField({
  id,
  value,
  onChange,
  min,
  disabled,
  invalid,
  placeholder = "Choose a date",
  className,
}: DateFieldProps) {
  const [open, setOpen] = useState(false)
  const selected = value ? parseDateKey(value) : undefined
  const years = periodYears()
  const minDate = min ? parseDateKey(min) : undefined

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-invalid={invalid}
            className={cn(
              "w-full justify-start rounded-lg bg-white px-3 font-normal",
              !value && "text-muted-foreground",
              className
            )}
          />
        }
      >
        <Icon
          icon="mingcute:calendar-2-line"
          className="text-muted-foreground"
        />
        <span className="truncate">
          {value ? formatLongDate(value) : placeholder}
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected ?? minDate}
          captionLayout="dropdown"
          startMonth={new Date(years[0], 0)}
          endMonth={new Date(years.at(-1)! + 1, 11)}
          weekStartsOn={1}
          disabled={minDate ? { before: minDate } : undefined}
          onSelect={(next) => {
            if (!next) return
            onChange(toDateKey(next))
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
