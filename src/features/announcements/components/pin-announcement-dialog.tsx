import { useState } from "react"
import { format, startOfToday } from "date-fns"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldSet,
  FieldLegend,
} from "@/components/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Spinner } from "@/components/ui/spinner"
import {
  usePinAnnouncement,
  usePinnedAnnouncements,
} from "@/features/announcements/hooks/use-announcements"
import {
  scopedPin,
  useAnnouncementScope,
} from "@/features/announcements/context/announcement-scope"
import type { Announcement } from "@/features/announcements/types/announcement.types"

const PIN_SLOTS = [1, 2] as const

interface PinAnnouncementDialogProps {
  announcement: Announcement
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PinAnnouncementDialog({
  announcement,
  open,
  onOpenChange,
}: PinAnnouncementDialogProps) {
  const scope = useAnnouncementScope()
  const isPinned = Boolean(scopedPin(announcement, scope))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 py-5 text-primary sm:max-w-md">
        <DialogHeader className="border-b px-6 pb-4">
          <DialogTitle>
            {isPinned ? "Edit pin" : "Pin announcement"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {scope.kind === "group"
              ? `Pinned posts stay at the top of ${scope.groupName}'s feed. There are two slots.`
              : "Pinned posts stay at the top of the feed. There are two slots."}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <PinForm
            announcement={announcement}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function PinForm({
  announcement,
  onDone,
}: {
  announcement: Announcement
  onDone: () => void
}) {
  const scope = useAnnouncementScope()
  const { data: pinned = [] } = usePinnedAnnouncements()
  const pinMutation = usePinAnnouncement()
  const currentPin = scopedPin(announcement, scope)
  const isPinned = Boolean(currentPin)

  const occupant = (slot: number) =>
    pinned.find(
      (item) =>
        scopedPin(item, scope)?.position === slot && item.id !== announcement.id
    )
  const firstFreeSlot = PIN_SLOTS.find((slot) => !occupant(slot)) ?? 1

  const [position, setPosition] = useState<number>(
    currentPin?.position ?? firstFreeSlot
  )
  const [expiresOn, setExpiresOn] = useState<Date | undefined>(
    currentPin?.expires_at ? new Date(currentPin.expires_at) : undefined
  )
  const [calendarOpen, setCalendarOpen] = useState(false)

  // A new pin can't take an occupied slot (the RPC refuses); moving an
  // existing pin onto the other one swaps them.
  const isSlotBlocked = (slot: number) => !isPinned && Boolean(occupant(slot))
  const allSlotsTaken = !isPinned && PIN_SLOTS.every(isSlotBlocked)
  const willSwap = isPinned && Boolean(occupant(position))

  const submit = () => {
    pinMutation.mutate(
      {
        announcementId: announcement.id,
        position,
        // The pin lasts through the chosen day.
        expiresAt: expiresOn
          ? new Date(
              expiresOn.getFullYear(),
              expiresOn.getMonth(),
              expiresOn.getDate(),
              23,
              59,
              59
            ).toISOString()
          : null,
        isPinned,
      },
      { onSuccess: onDone }
    )
  }

  return (
    <>
      <div className="flex flex-col gap-6 px-6">
        <FieldSet>
          <FieldLegend variant="label">Slot</FieldLegend>
          <RadioGroup
            value={String(position)}
            onValueChange={(value) => setPosition(Number(value))}
          >
            {PIN_SLOTS.map((slot) => {
              const other = occupant(slot)
              return (
                <Field
                  key={slot}
                  orientation="horizontal"
                  data-disabled={isSlotBlocked(slot) || undefined}
                >
                  <RadioGroupItem
                    value={String(slot)}
                    id={`pin-slot-${slot}`}
                    disabled={isSlotBlocked(slot)}
                  />
                  <FieldContent>
                    <FieldLabel htmlFor={`pin-slot-${slot}`}>
                      Pin {slot}
                    </FieldLabel>
                    <FieldDescription className="line-clamp-1">
                      {other ? `Currently: ${other.title}` : "Available"}
                    </FieldDescription>
                  </FieldContent>
                </Field>
              )
            })}
          </RadioGroup>
          {willSwap && (
            <FieldDescription>The two pins will swap places.</FieldDescription>
          )}
          {allSlotsTaken && (
            <FieldDescription className="text-destructive">
              Both slots are taken. Unpin an announcement first.
            </FieldDescription>
          )}
        </FieldSet>

        <Field>
          <FieldLabel>Expires</FieldLabel>
          <div className="flex items-center gap-2">
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger
                render={
                  <Button
                    variant="outline"
                    className="flex-1 justify-start font-normal"
                  />
                }
              >
                <Icon icon="mingcute:calendar-line" />
                {expiresOn ? format(expiresOn, "MMMM d, yyyy") : "Never"}
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={expiresOn}
                  onSelect={(date) => {
                    setExpiresOn(date)
                    setCalendarOpen(false)
                  }}
                  disabled={{ before: startOfToday() }}
                />
              </PopoverContent>
            </Popover>
            {expiresOn && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setExpiresOn(undefined)}
              >
                Clear
              </Button>
            )}
          </div>
          <FieldDescription>
            The pin is removed automatically after this day.
          </FieldDescription>
        </Field>
      </div>

      <DialogFooter className="border-t px-6">
        <DialogClose
          render={
            <Button variant="outline" disabled={pinMutation.isPending}>
              Cancel
            </Button>
          }
        />
        <Button
          onClick={submit}
          disabled={pinMutation.isPending || allSlotsTaken}
        >
          {pinMutation.isPending && <Spinner />}
          {isPinned ? "Save pin" : "Pin"}
        </Button>
      </DialogFooter>
    </>
  )
}
