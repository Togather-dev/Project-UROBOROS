import { useState } from "react"
import { Icon } from "@iconify/react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FieldError } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { TimeWheelPicker } from "@/features/events/components/time-wheel-picker"
import { useSetAttendanceTimes } from "@/features/events/hooks/use-event-people"
import type { AttendancePerson } from "@/features/events/types/attendance.types"
import {
  timeOnDay,
  toTimeInput,
} from "@/features/events/utils/attendance.utils"
import { formatLongDate } from "@/features/events/utils/event-dates"
import { fullName } from "@/lib/format"

export type TimeField = "in" | "out"

const TITLES: Record<TimeField, string> = {
  in: "Time in",
  out: "Time out",
}

const QUICK_MINUTES = [0, 15, 30, 45]

interface EditTimesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  eventId: string
  /** "yyyy-MM-dd": the time is put on the event's day. */
  eventDate: string
  person: AttendancePerson | null
  /** Which time the dialog sets; the other is left as it is. */
  field: TimeField
}

/** One person's Time in or Time out, chosen on a wheel. */
export function EditTimesDialog({
  open,
  onOpenChange,
  eventId,
  eventDate,
  person,
  field,
}: EditTimesDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 text-primary sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-primary">
            {TITLES[field]}
          </DialogTitle>
          <DialogDescription className="text-base text-foreground/80">
            {person ? fullName(person) : ""}, {formatLongDate(eventDate)}
          </DialogDescription>
        </DialogHeader>
        {open && person && (
          <TimeForm
            key={`${person.id}-${field}`}
            eventId={eventId}
            eventDate={eventDate}
            person={person}
            field={field}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

/** "HH:mm" now, on the browser's clock, as `timeOnDay` reads it. */
const nowValue = () => format(new Date(), "HH:mm")

function TimeForm({
  eventId,
  eventDate,
  person,
  field,
  onDone,
}: {
  eventId: string
  eventDate: string
  person: AttendancePerson
  field: TimeField
  onDone: () => void
}) {
  const save = useSetAttendanceTimes(eventId)
  const savedIn = toTimeInput(person.attended_time)
  const savedOut = toTimeInput(person.time_out)
  const saved = field === "in" ? savedIn : savedOut
  // An empty time opens at "now", the usual answer.
  const [value, setValue] = useState(saved || nowValue())
  const [cleared, setCleared] = useState(false)

  const timeIn = field === "in" ? (cleared ? "" : value) : savedIn
  const timeOut = field === "out" ? (cleared ? "" : value) : savedOut
  const error =
    timeOut && !timeIn
      ? field === "in"
        ? "Clear the time out first."
        : "Add a time in first."
      : timeIn && timeOut && timeOut < timeIn
        ? field === "in"
          ? "Time in can't be after time out."
          : "Time out can't be before time in."
        : null

  const pick = (next: string) => {
    setCleared(false)
    setValue(next)
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (error || !person.id) return
        save.mutate(
          {
            attendanceId: person.id,
            timeIn: timeIn ? timeOnDay(eventDate, timeIn) : null,
            timeOut: timeOut ? timeOnDay(eventDate, timeOut) : null,
          },
          { onSuccess: onDone }
        )
      }}
    >
      {cleared ? (
        <div className="flex h-60 flex-col items-center justify-center gap-3 rounded-xl bg-brand-surface text-center">
          <p className="text-base text-foreground/80">
            {TITLES[field]} will be cleared.
          </p>
          <Button type="button" variant="outline" onClick={() => pick(value)}>
            Undo
          </Button>
        </div>
      ) : (
        <TimeWheelPicker value={value} onChange={pick} />
      )}

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="border-brand-outline text-base text-primary hover:bg-brand-surface"
          onClick={() => pick(nowValue())}
        >
          <Icon icon="mingcute:time-line" className="size-5" />
          Now
        </Button>
        {QUICK_MINUTES.map((minute) => (
          <Button
            key={minute}
            type="button"
            variant="ghost"
            className="px-3 text-base text-primary tabular-nums hover:bg-brand-surface"
            aria-label={`Set minutes to ${minute}`}
            onClick={() =>
              pick(`${value.slice(0, 2)}:${String(minute).padStart(2, "0")}`)
            }
          >
            :{String(minute).padStart(2, "0")}
          </Button>
        ))}
      </div>

      {saved && !cleared && (
        <Button
          type="button"
          variant="link"
          className="h-auto self-center p-0 text-base text-destructive"
          onClick={() => setCleared(true)}
        >
          Clear {TITLES[field].toLowerCase()}
        </Button>
      )}

      {error && (
        <FieldError className="text-center text-base">{error}</FieldError>
      )}

      <DialogFooter>
        <DialogClose
          render={
            <Button
              variant="outline"
              type="button"
              className="text-base"
              disabled={save.isPending}
            >
              Close
            </Button>
          }
        />
        <Button
          type="submit"
          className="text-base"
          disabled={Boolean(error) || save.isPending}
        >
          {save.isPending && <Spinner />}
          {cleared ? "Clear time" : "Set Time"}
        </Button>
      </DialogFooter>
    </form>
  )
}
