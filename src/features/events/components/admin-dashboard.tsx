import { useMemo, type ComponentProps, type ReactNode } from "react"
import { Icon } from "@iconify/react"
import { useNavigate } from "react-router-dom"

import { ActionMenuItem } from "@/components/common/action-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"
import {
  useDownloadAttendanceSheet,
  useEventAttendance,
} from "@/features/events/hooks/use-event-people"
import type { EventDetail } from "@/features/events/types/event.types"
import {
  countAttendance,
  groupAttendance,
} from "@/features/events/utils/attendance.utils"
import { eventPaths } from "@/features/events/utils/event-paths"
import { cn } from "@/lib/utils"

interface AdminDashboardProps {
  event: EventDetail
  /** `can_manage_event_attendance`: the attendance, QR and sheet tiles. */
  canManageAttendance: boolean
  /** `can_edit_event`: the Configure Event tile. */
  canEdit: boolean
  /** Holds "Export attendance to Excel". */
  canExport: boolean
  /** Cancelled events keep their list but have no check-in code. */
  cancelled: boolean
  onOpenAttendance: () => void
  onShowCode: () => void
}

/**
 * The organisers' tools as large tiles near the top of the event, as in the
 * mobile app's Admin Dashboard, so the attendance list is one tap away
 * instead of at the bottom of a long page. Each tile follows its own
 * permission.
 */
export function AdminDashboard({
  event,
  canManageAttendance,
  canEdit,
  canExport,
  cancelled,
  onOpenAttendance,
  onShowCode,
}: AdminDashboardProps) {
  const navigate = useNavigate()
  const download = useDownloadAttendanceSheet()
  const canDownload = canManageAttendance && canExport
  const canShowCode = canManageAttendance && !cancelled

  return (
    <section aria-labelledby="admin-dashboard" className="flex flex-col gap-3">
      <h3 id="admin-dashboard" className="text-lg font-bold text-primary">
        Admin Dashboard
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {canManageAttendance && (
          <TileButton
            icon="mingcute:list-check-line"
            label="Open Attendance"
            description={<AttendanceSummary eventId={event.id} />}
            onClick={onOpenAttendance}
          />
        )}
        {canShowCode && (
          <TileButton
            icon="mingcute:qrcode-2-line"
            label="Event QR Code"
            onClick={onShowCode}
          />
        )}
        {canDownload && (
          <TileButton
            icon="mingcute:download-2-line"
            label={download.isPending ? "Downloading…" : "Download Sheet"}
            pending={download.isPending}
            onClick={() => download.mutate(event.id)}
          />
        )}
        {canEdit &&
          (event.series_id ? (
            // A repeating event first asks: this date only, or the series?
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <TileButton
                    icon="mingcute:settings-3-line"
                    label="Configure Event"
                  />
                }
              />
              <DropdownMenuContent
                align="start"
                sideOffset={6}
                className="w-72 p-1.5"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-2.5 pt-1.5 pb-2">
                    This event is part of a recurring series.
                  </DropdownMenuLabel>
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
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <TileButton
              icon="mingcute:settings-3-line"
              label="Configure Event"
              onClick={() => navigate(eventPaths.edit(event.id))}
            />
          ))}
      </div>
    </section>
  )
}

/** "12 registered · 5 attended", from the same query the list uses. */
function AttendanceSummary({ eventId }: { eventId: string }) {
  const { data, isPending, isError } = useEventAttendance(eventId, "")
  const counts = useMemo(
    () => countAttendance(groupAttendance(data ?? [])),
    [data]
  )
  if (isPending) return "Loading the list…"
  if (isError) return "See who is here"
  return `${counts.registered} registered · ${counts.present} attended`
}

interface TileContentProps {
  icon: string
  label: string
  description?: ReactNode
  pending?: boolean
}

/** A tile is a plain button, so a menu trigger can render it too. */
function TileButton({
  icon,
  label,
  description,
  pending = false,
  className,
  ...props
}: TileContentProps & ComponentProps<"button">) {
  return (
    <button
      type="button"
      disabled={pending}
      {...props}
      className={cn(
        "flex min-h-16 items-center gap-3 rounded-xl border border-brand-outline bg-brand-surface p-3 text-left text-primary transition-colors outline-none hover:border-primary/40 hover:bg-brand-tint focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-70 aria-expanded:border-primary",
        className
      )}
    >
      <span
        className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white"
        aria-hidden
      >
        {pending ? (
          <Spinner className="size-5" />
        ) : (
          <Icon icon={icon} className="size-5" />
        )}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-base leading-snug font-semibold">{label}</span>
        {description && (
          <span className="text-sm text-foreground/80">{description}</span>
        )}
      </span>
    </button>
  )
}
