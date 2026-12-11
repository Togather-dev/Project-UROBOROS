import { useMemo, useState } from "react"
import { Icon } from "@iconify/react"

import { ActionMenu, ActionMenuItem } from "@/components/common/action-menu"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { UserAvatar } from "@/components/common/UserAvatar"
import {
  EditTimesDialog,
  type TimeField,
} from "@/features/events/components/edit-times-dialog"
import { EventsEmpty } from "@/features/events/components/events-empty"
import {
  useAddAttendees,
  useEventAttendance,
  useMarkAbsent,
  useMarkPresent,
  useRemoveFromAttendance,
} from "@/features/events/hooks/use-event-people"
import type {
  AttendanceFamilyGroup,
  AttendancePerson,
  AttendeeType,
} from "@/features/events/types/attendance.types"
import type { EventDetail } from "@/features/events/types/event.types"
import {
  countAttendance,
  formatClock,
  groupAttendance,
} from "@/features/events/utils/attendance.utils"
import { isCancelled } from "@/features/events/utils/event.utils"
import { useDebounce } from "@/hooks/use-debounce"
import { fullName } from "@/lib/format"
import { cn } from "@/lib/utils"

type PendingAction =
  | { kind: "absent"; person: AttendancePerson }
  | { kind: "remove"; person: AttendancePerson }
  | { kind: "times"; person: AttendancePerson; field: TimeField }

/**
 * The organisers' list, after the mobile app's attendance screen. The totals
 * and search stay put above the list; below, one card per family with a row
 * per person: name and contact with the Present | Absent switch, then their
 * Time in and Time out (tap one to set just that time on a wheel).
 */
export function AttendanceSection({ event }: { event: EventDetail }) {
  const [search, setSearch] = useState("")
  const debounced = useDebounce(search.trim(), 400)
  const { data, isPending, isError, isPlaceholderData, refetch } =
    useEventAttendance(event.id, debounced)
  const groups = useMemo(() => groupAttendance(data ?? []), [data])
  const counts = countAttendance(groups)
  const readOnly = isCancelled(event)

  const [pending, setPending] = useState<PendingAction | null>(null)
  const markPresent = useMarkPresent(event.id)
  const markAbsent = useMarkAbsent(event.id)
  const remove = useRemoveFromAttendance(event.id)
  const addAttendees = useAddAttendees(event.id)

  const busyIds = new Set(
    [
      markPresent.isPending && markPresent.variables,
      markAbsent.isPending && markAbsent.variables,
    ].filter((id): id is string => typeof id === "string")
  )

  const actions: PersonActions = {
    readOnly,
    busyIds,
    onPresent: (person) => person.id && markPresent.mutate(person.id),
    // Marking someone absent clears their times, so it asks first when
    // there are times to lose.
    onAbsent: (person) => {
      if (!person.id) return
      if (person.status === "present") setPending({ kind: "absent", person })
      else markAbsent.mutate(person.id)
    },
    onEditTimes: (person, field) =>
      setPending({ kind: "times", person, field }),
    onRemove: (person) => setPending({ kind: "remove", person }),
    onAddMember: (person) =>
      person.attendee_id &&
      addAttendees.mutate([
        {
          attendee_id: person.attendee_id,
          attendee_type: person.attendee_type,
          first_name: person.first_name,
          last_name: person.last_name,
          mobile_number: person.mobile_number ?? null,
          family_id: person.family_id,
        },
      ]),
    adding: addAttendees.isPending,
  }

  return (
    <section
      aria-labelledby="attendance"
      className="flex min-h-0 flex-1 flex-col"
    >
      <h3 id="attendance" className="sr-only">
        Attendance list
      </h3>
      <div className="flex shrink-0 flex-col gap-2.5 border-b border-brand-outline px-4 py-3 md:px-6">
        <dl
          className="grid grid-cols-3 divide-x divide-brand-outline rounded-xl border border-brand-outline bg-brand-surface"
          aria-live="polite"
        >
          <Count label="Total registered" value={counts.registered} />
          <Count label="Total attended" value={counts.present} />
          <Count label="Total pending" value={counts.notYet} />
        </dl>
        <InputGroup className="h-10 rounded-full border-brand-outline bg-white">
          <InputGroupAddon className="pl-3.5">
            <Icon icon="mingcute:search-line" className="size-5" />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Attendee"
            aria-label="Search attendee by name or mobile"
            className="text-base md:text-base"
          />
          {isPlaceholderData ? (
            <InputGroupAddon align="inline-end" className="pr-3.5">
              <Spinner className="size-5" />
            </InputGroupAddon>
          ) : (
            search && (
              <InputGroupAddon align="inline-end" className="pr-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 text-primary"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                >
                  <Icon icon="mingcute:close-line" className="size-5" />
                </Button>
              </InputGroupAddon>
            )
          )}
        </InputGroup>
        {readOnly && (
          <p
            role="status"
            className="flex items-center gap-2 text-sm text-foreground/80"
          >
            <Icon
              icon="mingcute:information-line"
              className="size-4 shrink-0 text-primary"
              aria-hidden
            />
            This event was cancelled, so its list can't be changed.
          </p>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto bg-brand-surface/40 px-4 py-3 md:px-6">
        {isPending ? (
          <ListSkeleton />
        ) : isError ? (
          <EventsEmpty
            icon="mingcute:wifi-off-line"
            tone="danger"
            title="We couldn't load the list"
            description="Please check your internet connection and try again."
            action={
              <Button variant="outline" onClick={() => void refetch()}>
                <Icon icon="mingcute:refresh-2-line" />
                Try again
              </Button>
            }
          />
        ) : groups.length === 0 ? (
          <EventsEmpty
            icon="mingcute:user-search-line"
            title={
              debounced ? "No attendees match your search" : "No attendees yet"
            }
            description={
              debounced
                ? "Try part of a first name, surname or mobile number."
                : "People appear here when they register, scan the check-in code, or you add them."
            }
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {groups.map((group) => (
              <FamilyCard
                key={group.family_id}
                group={group}
                actions={actions}
              />
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={pending?.kind === "absent"}
        onOpenChange={(open) => !open && setPending(null)}
        title="Mark as absent?"
        description={
          pending
            ? `${fullName(pending.person)}'s time in and time out will be cleared.`
            : ""
        }
        confirmText="Mark absent"
        isPending={markAbsent.isPending}
        onConfirm={() =>
          pending?.person.id &&
          markAbsent.mutate(pending.person.id, {
            onSuccess: () => setPending(null),
          })
        }
      />
      <ConfirmDialog
        open={pending?.kind === "remove"}
        onOpenChange={(open) => !open && setPending(null)}
        title="Remove from the list?"
        description={
          pending
            ? `${fullName(pending.person)} will be taken off this event's list, with their registration and times.`
            : ""
        }
        confirmText="Remove"
        destructive
        isPending={remove.isPending}
        onConfirm={() =>
          pending?.person.id &&
          remove.mutate(pending.person.id, {
            onSuccess: () => setPending(null),
          })
        }
      />
      <EditTimesDialog
        open={pending?.kind === "times"}
        onOpenChange={(open) => !open && setPending(null)}
        eventId={event.id}
        eventDate={event.date}
        person={pending?.kind === "times" ? pending.person : null}
        field={pending?.kind === "times" ? pending.field : "in"}
      />
    </section>
  )
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center px-2 py-1.5 text-center">
      <dd className="text-xl leading-tight font-bold text-primary tabular-nums">
        {value}
      </dd>
      <dt className="text-sm leading-tight text-foreground/80">{label}</dt>
    </div>
  )
}

type PersonActions = {
  readOnly: boolean
  busyIds: Set<string>
  adding: boolean
  onPresent: (person: AttendancePerson) => void
  onAbsent: (person: AttendancePerson) => void
  onEditTimes: (person: AttendancePerson, field: TimeField) => void
  onRemove: (person: AttendancePerson) => void
  onAddMember: (person: AttendancePerson) => void
}

const GROUP_TITLES: Record<AttendeeType, string> = {
  parents: "Parent(s) / Guardian(s)",
  children: "Children",
}

function FamilyCard({
  group,
  actions,
}: {
  group: AttendanceFamilyGroup
  actions: PersonActions
}) {
  const lists = (["parents", "children"] as const)
    .map((type) => ({
      type,
      people: group.onList.filter((person) => person.attendee_type === type),
    }))
    .filter((list) => list.people.length > 0)

  return (
    <li className="overflow-hidden rounded-xl border border-brand-outline bg-white shadow-xs">
      <h4 className="sr-only">{group.title}</h4>
      {lists.map((list, i) => (
        <div
          key={list.type}
          className={cn(i > 0 && "border-t border-brand-outline/60")}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 px-3 pt-2">
            <h5 className="text-sm font-semibold text-foreground/70">
              {GROUP_TITLES[list.type]}
            </h5>
            {i === 0 && group.addedBy && (
              <span className="text-sm text-foreground/70">
                Added by {group.addedBy}
              </span>
            )}
          </div>
          <ul className="divide-y divide-brand-outline/60">
            {list.people.map((person) => (
              <PersonRow
                key={person.id ?? person.attendee_id}
                person={person}
                showContact={list.type === "parents"}
                actions={actions}
              />
            ))}
          </ul>
        </div>
      ))}
      {group.notAdded.length > 0 && !actions.readOnly && (
        <Collapsible className="border-t border-brand-outline/70">
          <CollapsibleTrigger className="group/more flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-semibold text-foreground/80 outline-none hover:bg-brand-surface focus-visible:ring-3 focus-visible:ring-ring/50">
            {group.notAdded.length} Not added to the family
            <Icon
              icon="mingcute:down-line"
              className="size-5 shrink-0 transition-transform group-data-[panel-open]/more:rotate-180"
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="divide-y divide-brand-outline/60 border-t border-brand-outline/60">
              {group.notAdded.map((person) => (
                <li
                  key={person.attendee_id}
                  className="flex items-center gap-3 px-3 py-2"
                >
                  <UserAvatar
                    person={person}
                    size="sm"
                    className="opacity-70"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-medium text-foreground/80">
                      {fullName(person)}
                    </span>
                    <span className="block text-sm text-foreground/70">
                      Not Added
                      {person.attendee_type === "children" ? " · Child" : ""}
                    </span>
                  </span>
                  <Button
                    variant="outline"
                    className="border-brand-outline text-base text-primary hover:bg-brand-surface"
                    aria-label={`Add ${fullName(person)} as present`}
                    disabled={actions.adding}
                    onClick={() => actions.onAddMember(person)}
                  >
                    <Icon icon="mingcute:add-line" className="size-4" />
                    Add
                  </Button>
                </li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      )}
    </li>
  )
}

const STATUS_PILLS = {
  present: {
    label: "Present",
    className: "bg-primary text-primary-foreground",
  },
  absent: { label: "Absent", className: "bg-destructive text-white" },
  pending: { label: "Pending", className: "bg-muted text-foreground/80" },
  not_added: { label: "Not Added", className: "bg-muted text-foreground/80" },
} as const

function PersonRow({
  person,
  showContact,
  actions,
}: {
  person: AttendancePerson
  showContact: boolean
  actions: PersonActions
}) {
  const present = person.status === "present"
  const absent = person.status === "absent"
  const timeIn = formatClock(person.attended_time)
  const timeOut = formatClock(person.time_out)
  const busy = person.id ? actions.busyIds.has(person.id) : false
  const name = fullName(person)
  const editable = !actions.readOnly && Boolean(person.id)
  const pill = STATUS_PILLS[person.status]

  return (
    <li className="flex gap-3 px-3 py-2.5">
      <UserAvatar person={person} size="sm" className="mt-0.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="min-w-0">
            <p className="truncate text-base leading-snug font-semibold text-primary">
              {name}
              {person.is_me && (
                <span className="font-normal text-foreground/80"> (You)</span>
              )}
            </p>
            {showContact && (
              <p className="text-sm text-foreground/70 tabular-nums">
                {person.mobile_number ? (
                  <a
                    href={`tel:${person.mobile_number.replace(/\s+/g, "")}`}
                    className="inline-flex items-center gap-1 underline-offset-4 hover:text-primary hover:underline"
                  >
                    <Icon icon="mingcute:phone-line" className="size-3.5" />
                    {person.mobile_number}
                  </a>
                ) : (
                  "No mobile number"
                )}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1">
            {actions.readOnly ? (
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-sm font-semibold",
                  pill.className
                )}
              >
                {pill.label}
              </span>
            ) : (
              <>
                {busy && <Spinner className="mr-1 size-4 text-primary" />}
                <div
                  role="group"
                  aria-label={`Attendance for ${name}`}
                  className="flex rounded-full border border-brand-outline bg-brand-surface p-0.5"
                >
                  <Segment
                    label="Present"
                    active={present}
                    activeClassName="bg-primary text-primary-foreground"
                    disabled={busy}
                    ariaLabel={`Mark ${name} present`}
                    onClick={() => !present && actions.onPresent(person)}
                  />
                  <Segment
                    label="Absent"
                    active={absent}
                    activeClassName="bg-destructive text-white"
                    disabled={busy}
                    ariaLabel={`Mark ${name} absent`}
                    onClick={() => !absent && actions.onAbsent(person)}
                  />
                </div>
                <ActionMenu
                  trigger="more"
                  label={`Options for ${name}`}
                  title={name}
                >
                  <ActionMenuItem
                    icon="mingcute:delete-2-line"
                    title="Remove from list…"
                    description="Takes them off this event"
                    destructive
                    onClick={() => actions.onRemove(person)}
                  />
                </ActionMenu>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <TimeChip
            label="Time in"
            value={timeIn}
            disabled={!editable || absent}
            onClick={() => actions.onEditTimes(person, "in")}
          />
          <TimeChip
            label="Time out"
            value={timeOut}
            disabled={!editable || absent || !timeIn}
            onClick={() => actions.onEditTimes(person, "out")}
          />
        </div>
      </div>
    </li>
  )
}

/** "Time in 8:29 PM": tap to set or correct that one time. */
function TimeChip({
  label,
  value,
  disabled,
  onClick,
}: {
  label: string
  value: string | null
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={`${label} ${value ?? "not set"}. Change ${label.toLowerCase()}`}
      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-surface px-2.5 text-sm tabular-nums transition-colors outline-none hover:bg-brand-tint focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default disabled:hover:bg-brand-surface"
    >
      <span className="text-foreground/70">{label}</span>
      <span className="font-semibold text-primary">{value ?? "--:--"}</span>
    </button>
  )
}

/** One half of the Present | Absent switch, as in the mobile app. */
function Segment({
  label,
  active,
  activeClassName,
  disabled,
  ariaLabel,
  onClick,
}: {
  label: string
  active: boolean
  activeClassName: string
  disabled: boolean
  ariaLabel: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "h-8 rounded-full px-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60",
        active
          ? activeClassName
          : "text-foreground/70 hover:bg-white hover:text-primary"
      )}
    >
      {label}
    </button>
  )
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      {Array.from({ length: 2 }, (_, i) => (
        <div
          key={i}
          className="flex flex-col gap-3 rounded-xl border border-brand-outline bg-white p-3"
        >
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ))}
    </div>
  )
}
