import { useState } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import { AddPeopleDialog } from "@/features/events/components/add-people-dialog"
import { AttendanceSection } from "@/features/events/components/attendance-section"
import type { EventDetail } from "@/features/events/types/event.types"
import {
  formatEventTime,
  formatShortDate,
} from "@/features/events/utils/event-dates"
import { isCancelled } from "@/features/events/utils/event.utils"

/**
 * The attendance list on its own, opened from the Admin Dashboard (as the
 * mobile app's attendance screen): a slim header with the way back, the
 * event and Add people, then the list filling the pane.
 */
export function AttendanceView({
  event,
  onBack,
}: {
  event: EventDetail
  onBack: () => void
}) {
  const [addOpen, setAddOpen] = useState(false)
  const canAddPeople = !isCancelled(event)
  const time = formatEventTime(event.time)

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-center gap-2 border-b border-brand-outline px-2 py-2 md:px-4">
        <Button
          variant="ghost"
          className="h-11 shrink-0 text-base text-primary"
          aria-label="Back to event details"
          onClick={onBack}
        >
          <Icon icon="mingcute:left-line" className="size-5" />
          Back
        </Button>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg leading-tight font-bold text-primary">
            Attendance
          </h2>
          <p className="truncate text-sm text-foreground/80">
            {event.name} · {formatShortDate(event.date)}
            {time && `, ${time}`}
          </p>
        </div>
        {canAddPeople && (
          <Button
            className="shrink-0 text-base"
            onClick={() => setAddOpen(true)}
          >
            <Icon icon="mingcute:user-add-2-line" className="size-5" />
            <span className="hidden sm:inline">Add Attendee</span>
            <span className="sm:hidden">Add</span>
          </Button>
        )}
      </header>

      <AttendanceSection event={event} />

      {canAddPeople && (
        <AddPeopleDialog
          open={addOpen}
          onOpenChange={setAddOpen}
          eventId={event.id}
        />
      )}
    </div>
  )
}
