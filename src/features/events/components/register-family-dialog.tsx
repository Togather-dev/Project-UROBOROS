import { useState } from "react"

import { UserAvatar } from "@/components/common/UserAvatar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { useSaveRegistration } from "@/features/events/hooks/use-event-people"
import type { HouseholdMember } from "@/features/events/services/attendance.service"
import type { EventDetail } from "@/features/events/types/event.types"
import {
  formatEventTime,
  formatLongDate,
} from "@/features/events/utils/event-dates"
import { fullName } from "@/lib/format"
import { cn } from "@/lib/utils"

interface RegisterFamilyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  event: EventDetail
  household: HouseholdMember[]
}

/** One switch per household member; saving adds and removes in one go. */
export function RegisterFamilyDialog({
  open,
  onOpenChange,
  event,
  household,
}: RegisterFamilyDialogProps) {
  const time = formatEventTime(event.time)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 p-0 text-primary sm:max-w-lg">
        <DialogHeader className="gap-0.5 border-b px-6 py-5">
          <DialogTitle className="text-2xl font-bold text-primary">
            Register
          </DialogTitle>
          <DialogDescription className="text-base text-foreground/80">
            {event.name}, {formatLongDate(event.date)}
            {time && ` at ${time}`}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <RegisterForm
            event={event}
            household={household}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function RegisterForm({
  event,
  household,
  onDone,
}: {
  event: EventDetail
  household: HouseholdMember[]
  onDone: () => void
}) {
  const save = useSaveRegistration(event.id)
  const [chosen, setChosen] = useState(
    () =>
      new Set(
        household
          .filter((member) => member.registered)
          .map((member) => member.attendee_id)
      )
  )

  // You first, then adults, then children, each by first name.
  const members = [...household].sort(
    (a, b) =>
      Number(b.is_me) - Number(a.is_me) ||
      a.attendee_type.localeCompare(b.attendee_type) * -1 ||
      a.first_name.localeCompare(b.first_name)
  )
  const add = household.filter(
    (member) => !member.registered && chosen.has(member.attendee_id)
  )
  const remove = household
    .filter((member) => member.registered && !chosen.has(member.attendee_id))
    .map((member) => member.attendee_id)
  const unchanged = add.length === 0 && remove.length === 0
  const summary = [
    add.length > 0 && `Adding ${add.length}`,
    remove.length > 0 && `Removing ${remove.length}`,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <>
      <div className="min-h-0 overflow-y-auto px-4 py-4 sm:px-6">
        {members.length === 0 ? (
          <p className="px-2 py-8 text-center text-base text-foreground/80">
            There's no one in your family yet. Add family members in the Saint
            Laurence app.
          </p>
        ) : (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 text-base text-foreground/80">
              Tick everyone who is coming.
            </legend>
            {members.map((member) => {
              const checked = chosen.has(member.attendee_id)
              const locked = member.checked_in
              return (
                <label
                  key={member.attendee_id}
                  className={cn(
                    "flex min-h-16 items-center gap-4 rounded-2xl border-2 px-4 py-3 transition-colors",
                    checked
                      ? "border-primary bg-brand-tint"
                      : "border-brand-outline bg-white hover:bg-brand-surface",
                    locked ? "cursor-not-allowed" : "cursor-pointer"
                  )}
                >
                  <Checkbox
                    checked={checked}
                    disabled={locked || save.isPending}
                    onCheckedChange={(next) =>
                      setChosen((previous) => {
                        const set = new Set(previous)
                        if (next) set.add(member.attendee_id)
                        else set.delete(member.attendee_id)
                        return set
                      })
                    }
                    className="size-6 rounded-md border-2 border-primary/40 [&_svg]:size-4"
                  />
                  <UserAvatar person={member} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-base font-semibold text-primary">
                      {fullName(member)}
                      {member.is_me && (
                        <span className="font-normal text-foreground/80">
                          {" "}
                          (You)
                        </span>
                      )}
                    </span>
                    <span className="text-sm text-foreground/80">
                      {locked
                        ? "Checked in"
                        : member.attendee_type === "children"
                          ? "Child"
                          : "Adult"}
                    </span>
                  </span>
                </label>
              )
            })}
          </fieldset>
        )}
      </div>

      <DialogFooter className="m-0 flex-col gap-3 rounded-none border-t bg-transparent px-4 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
        <p
          className="text-center text-base font-medium text-primary sm:mr-auto sm:text-left"
          aria-live="polite"
        >
          {summary || "No changes yet"}
        </p>
        <DialogClose
          render={
            <Button
              variant="outline"
              className="h-12 text-base"
              disabled={save.isPending}
            >
              Cancel
            </Button>
          }
        />
        <Button
          className="h-12 text-base"
          disabled={unchanged || save.isPending}
          onClick={() => save.mutate({ add, remove }, { onSuccess: onDone })}
        >
          {save.isPending && <Spinner />}
          Submit
        </Button>
      </DialogFooter>
    </>
  )
}
