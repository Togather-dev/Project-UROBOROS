import { useState, type ReactNode } from "react"
import { Icon } from "@iconify/react"
import { useNavigate } from "react-router-dom"

import { ActionMenu, ActionMenuItem } from "@/components/common/action-menu"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { LinkifiedText } from "@/components/common/LinkifiedText"
import { Button } from "@/components/ui/button"
import { DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { AdminDashboard } from "@/features/events/components/admin-dashboard"
import { AttendanceView } from "@/features/events/components/attendance-view"
import { CheckInCodeDialog } from "@/features/events/components/check-in-code-dialog"
import { EventFamilySection } from "@/features/events/components/event-family-section"
import { EventFacts } from "@/features/events/components/event-facts"
import { EventVolunteers } from "@/features/events/components/event-volunteers"
import { EventsEmpty } from "@/features/events/components/events-empty"
import { RegisterFamilyDialog } from "@/features/events/components/register-family-dialog"
import { useHousehold } from "@/features/events/hooks/use-event-people"
import {
  useCancelEvent,
  useCanEditEvent,
  useCanManageEventAttendance,
  useDeleteEvent,
  useEvent,
} from "@/features/events/hooks/use-events"
import type { EventDetail as Event } from "@/features/events/types/event.types"
import {
  formatEventTime,
  formatShortDate,
  hasEventStarted,
  isEventPast,
  isEventToday,
} from "@/features/events/utils/event-dates"
import { eventImageUrl, isCancelled } from "@/features/events/utils/event.utils"
import { eventPaths } from "@/features/events/utils/event-paths"
import { MinistryImage } from "@/features/ministries/components/ministry-image"
import { PERMISSIONS } from "@/features/permissions/constants"
import { usePermissionChecker } from "@/features/permissions/hooks/use-permissions"
import { cn } from "@/lib/utils"

export type EventView = "details" | "attendance"

interface EventDetailProps {
  eventId: string
  /** The event's page, or its attendance list (`?view=attendance`). */
  view: EventView
  onViewChange: (view: EventView) => void
  /** Back to the list (mobile), or after the event is deleted. */
  onClose: () => void
}

/**
 * The right pane. The event's page: the banner, the name and a status line,
 * for organisers the Admin Dashboard (as in the mobile app), the facts, the
 * family's registration and the volunteers. "Open Attendance" swaps the
 * pane for the attendance list, so it needs no scrolling to reach.
 */
export function EventDetail({
  eventId,
  view,
  onViewChange,
  onClose,
}: EventDetailProps) {
  const { data: event, isPending, isError } = useEvent(eventId)

  if (isPending) {
    return (
      <div className="flex flex-col gap-5 p-4 md:p-8" aria-busy="true">
        <Skeleton className="aspect-[16/5] w-full rounded-2xl" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-36 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
      </div>
    )
  }

  // RLS hides private events the user can't see, so a missing row covers both.
  if (isError || !event) {
    return (
      <EventsEmpty
        className="m-4"
        icon="mingcute:calendar-2-line"
        title="This event is no longer available."
        description="It may have been removed, or it isn't shared with you."
        action={
          <Button variant="outline" onClick={onClose}>
            <Icon icon="mingcute:left-line" />
            Go back
          </Button>
        }
      />
    )
  }

  return (
    <EventPanel
      key={event.id}
      event={event}
      view={view}
      onViewChange={onViewChange}
      onClose={onClose}
    />
  )
}

function EventPanel({
  event,
  view,
  onViewChange,
  onClose,
}: Omit<EventDetailProps, "eventId"> & { event: Event }) {
  const navigate = useNavigate()
  const { can } = usePermissionChecker()
  const canEdit = useCanEditEvent(event.id)
  const canManageAttendance = useCanManageEventAttendance(event.id)
  const household = useHousehold(event.id)
  const cancelled = isCancelled(event)
  const started = hasEventStarted(event)

  const canCancel = can(PERMISSIONS.manageAllEvents) && !cancelled && !started
  const canDelete = can(PERMISSIONS.manageAllEvents) && !cancelled
  const canExport = canManageAttendance && can(PERMISSIONS.exportAttendance)
  const canShowCode = canManageAttendance && !cancelled
  const hasMenu = canEdit || canCancel || canDelete

  const [codeOpen, setCodeOpen] = useState(false)
  const [registerOpen, setRegisterOpen] = useState(false)
  const [confirm, setConfirm] = useState<"cancel" | "delete" | null>(null)
  const cancelMutation = useCancelEvent()
  const deleteMutation = useDeleteEvent()

  const today = isEventToday(event)
  const past = isEventPast(event)
  const hasDashboard = canManageAttendance || canEdit

  if (view === "attendance" && canManageAttendance) {
    return (
      <AttendanceView event={event} onBack={() => onViewChange("details")} />
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-14 shrink-0 items-center border-b border-brand-outline px-2 lg:hidden">
        <Button
          variant="ghost"
          className="h-11 text-base text-primary"
          onClick={onClose}
        >
          <Icon icon="mingcute:left-line" className="size-5" />
          All events
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-7 px-4 py-4 md:px-6 md:py-5">
          <div className="flex flex-col gap-4">
            <div className={cn("relative", event.ministry && "pb-6")}>
              <img
                src={eventImageUrl(event)}
                alt=""
                className={cn(
                  "w-full rounded-2xl bg-brand-tint object-cover",
                  hasDashboard ? "aspect-[5/1]" : "aspect-[16/5]",
                  cancelled && "grayscale-[60%]"
                )}
              />
              {event.ministry && (
                <MinistryImage
                  path={event.ministry.image_url}
                  shape="circle"
                  className="absolute bottom-0 left-4 size-14 ring-4 ring-white"
                />
              )}
            </div>

            <header className="flex items-start justify-between gap-4">
              <h2
                className={cn(
                  "min-w-0 text-2xl leading-tight font-bold text-balance text-primary",
                  cancelled && "line-through decoration-2"
                )}
              >
                {event.name}
              </h2>
              {hasMenu && (
                <ActionMenu
                  trigger="settings"
                  label={`Manage ${event.name}`}
                  title="Configure Event"
                  className="size-11"
                >
                  {canEdit &&
                    (event.series_id ? (
                      <>
                        <ActionMenuItem
                          icon="mingcute:edit-2-line"
                          title="Edit this event only"
                          description="The rest of the series is not affected."
                          onClick={() => navigate(eventPaths.edit(event.id))}
                        />
                        <ActionMenuItem
                          icon="mingcute:repeat-line"
                          title="Edit entire series"
                          description="Changes will apply only to upcoming events. Past events will remain unchanged."
                          onClick={() =>
                            navigate(eventPaths.editSeries(event.series_id!))
                          }
                        />
                      </>
                    ) : (
                      <ActionMenuItem
                        icon="mingcute:edit-2-line"
                        title="Edit event"
                        description="Details, date, time and volunteers"
                        onClick={() => navigate(eventPaths.edit(event.id))}
                      />
                    ))}
                  {canEdit && (canCancel || canDelete) && (
                    <DropdownMenuSeparator />
                  )}
                  {canCancel && (
                    <ActionMenuItem
                      icon="mingcute:close-circle-line"
                      title="Cancel Event…"
                      description="Closes registration and check-in"
                      destructive
                      onClick={() => setConfirm("cancel")}
                    />
                  )}
                  {canDelete && (
                    <ActionMenuItem
                      icon="mingcute:delete-2-line"
                      title="Delete event…"
                      description="Only for events nobody registered for"
                      destructive
                      onClick={() => setConfirm("delete")}
                    />
                  )}
                </ActionMenu>
              )}
            </header>

            {event.description && (
              <LinkifiedText
                text={event.description}
                className="-mt-1 text-base leading-relaxed whitespace-pre-line text-foreground/90"
              />
            )}

            {cancelled ? (
              <StatusBanner tone="danger" icon="mingcute:close-circle-line">
                This event has been cancelled. Registration and check-in are
                closed.
              </StatusBanner>
            ) : today ? (
              <StatusBanner tone="brand" icon="mingcute:calendar-day-line">
                This event is happening today
                {event.time ? `, at ${formatEventTime(event.time)}` : ""}.
              </StatusBanner>
            ) : past ? (
              <StatusBanner tone="neutral" icon="mingcute:history-line">
                This event has already taken place.
              </StatusBanner>
            ) : null}

            <EventFacts event={event} />

            {hasDashboard && (
              <AdminDashboard
                event={event}
                canManageAttendance={canManageAttendance}
                canEdit={canEdit}
                canExport={canExport}
                cancelled={cancelled}
                onOpenAttendance={() => onViewChange("attendance")}
                onShowCode={() => setCodeOpen(true)}
              />
            )}
          </div>

          <EventFamilySection
            event={event}
            household={household}
            onRegister={() => setRegisterOpen(true)}
          />

          {(canManageAttendance || canEdit) && event.requires_attendance && (
            <EventVolunteers eventId={event.id} canEdit={canEdit} />
          )}
        </div>
      </div>

      {household.data && (
        <RegisterFamilyDialog
          open={registerOpen}
          onOpenChange={setRegisterOpen}
          event={event}
          household={household.data}
        />
      )}

      {canShowCode && (
        <CheckInCodeDialog
          open={codeOpen}
          onOpenChange={setCodeOpen}
          event={event}
        />
      )}

      <ConfirmDialog
        open={confirm === "cancel"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Cancel event?"
        description={`${event.name} on ${formatShortDate(event.date)} will show as cancelled. Registration and check-in close, and the list is kept. This can't be undone.`}
        confirmText="Cancel event"
        cancelText="Keep event"
        destructive
        isPending={cancelMutation.isPending}
        onConfirm={() =>
          cancelMutation.mutate(event.id, {
            onSuccess: () => setConfirm(null),
          })
        }
      />
      <ConfirmDialog
        open={confirm === "delete"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Delete event?"
        description={`${event.name} on ${formatShortDate(event.date)} will be removed for everyone. An event people registered for can't be deleted: cancel it instead.`}
        confirmText="Delete"
        destructive
        isPending={deleteMutation.isPending}
        onConfirm={() =>
          deleteMutation.mutate(event.id, {
            onSuccess: () => {
              setConfirm(null)
              onClose()
            },
          })
        }
      />
    </div>
  )
}

const BANNER_TONES = {
  danger: "border-destructive/25 bg-destructive/5 text-destructive",
  brand: "border-primary/20 bg-brand-tint text-primary",
  neutral: "border-brand-outline bg-muted/60 text-foreground/90",
} as const

function StatusBanner({
  tone,
  icon,
  children,
}: {
  tone: keyof typeof BANNER_TONES
  icon: string
  children: ReactNode
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-xl border px-3 py-2.5 text-base font-medium",
        BANNER_TONES[tone]
      )}
    >
      <Icon icon={icon} className="mt-0.5 size-5 shrink-0" aria-hidden />
      <p>{children}</p>
    </div>
  )
}
