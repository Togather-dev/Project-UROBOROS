import { Icon } from "@iconify/react"

import { UserAvatar } from "@/components/common/UserAvatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { useHousehold } from "@/features/events/hooks/use-event-people"
import type { HouseholdMember } from "@/features/events/services/attendance.service"
import type { EventDetail } from "@/features/events/types/event.types"
import { isEventPast } from "@/features/events/utils/event-dates"
import { isCancelled } from "@/features/events/utils/event.utils"
import { fullName } from "@/lib/format"
import { cn } from "@/lib/utils"

type Household = ReturnType<typeof useHousehold>

/** Who in the user's family is registered, and whether they still can. */
function familyRegistration(event: EventDetail, household: Household) {
  const cancelled = isCancelled(event)
  const past = isEventPast(event)
  const registered = sortMembers(
    household.data?.filter((member) => member.registered) ?? []
  )
  const canRegister = !cancelled && !past && Boolean(household.data)
  const closedReason = cancelled
    ? "Registration is closed because this event was cancelled."
    : past
      ? "Registration is closed because this event has taken place."
      : household.isError
        ? "We couldn't load your family. Please reload the page."
        : household.data === null
          ? "Link your account to a family to register."
          : "Loading your family…"
  return { cancelled, past, registered, canRegister, closedReason }
}

/** You first, then adults, then children, each by first name. */
function sortMembers(members: HouseholdMember[]) {
  return [...members].sort(
    (a, b) =>
      Number(b.is_me) - Number(a.is_me) ||
      b.attendee_type.localeCompare(a.attendee_type) ||
      a.first_name.localeCompare(b.first_name)
  )
}

const peopleCount = (n: number) => `${n} ${n === 1 ? "person" : "people"}`

interface EventFamilySectionProps {
  event: EventDetail
  household: Household
  onRegister: () => void
}

/**
 * "RSVP List": who in your family is registered, with the Register button beside the
 * heading as in the mobile app. Once registration is closed the button
 * stays, disabled, with the reason underneath.
 */
export function EventFamilySection({
  event,
  household,
  onRegister,
}: EventFamilySectionProps) {
  const { cancelled, past, registered, canRegister, closedReason } =
    familyRegistration(event, household)
  const hasRegistered = registered.length > 0

  return (
    <section aria-labelledby="rsvp-list" className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="rsvp-list" className="text-lg font-bold text-primary">
          RSVP List
          {hasRegistered && (
            <span className="ml-2 text-base font-normal text-foreground/80">
              {peopleCount(registered.length)} registered
            </span>
          )}
        </h3>
        <Button
          variant={hasRegistered ? "outline" : "default"}
          className={cn(
            "text-base",
            hasRegistered &&
              "border-brand-outline text-primary hover:bg-brand-surface"
          )}
          disabled={!canRegister}
          onClick={onRegister}
        >
          <Icon icon="mingcute:user-add-2-line" className="size-5" />
          {hasRegistered ? "Change registration" : "Register"}
        </Button>
      </div>

      <div className="rounded-xl border border-brand-outline bg-white">
        {household.isPending ? (
          <div className="flex flex-col gap-2 p-3">
            <Skeleton className="h-9 w-64" />
          </div>
        ) : household.isError ? (
          <Message icon="mingcute:warning-line" tone="danger">
            We couldn't load your family. Please reload the page.
          </Message>
        ) : household.data === null ? (
          <Message icon="mingcute:information-line">
            Your account isn't linked to a family yet. Set up your family in the
            Saint Laurence app to register for events.
          </Message>
        ) : !hasRegistered ? (
          <Message icon="mingcute:user-3-line">
            {past || cancelled
              ? "No one from your family was registered."
              : "No one from your family is registered yet."}
          </Message>
        ) : (
          <ul className="divide-y divide-brand-outline/70">
            {registered.map((member) => (
              <li
                key={member.attendee_id}
                className="flex items-center gap-3 px-3 py-2"
              >
                <UserAvatar person={member} size="sm" />
                <span className="min-w-0 flex-1 truncate text-base font-semibold text-primary">
                  {fullName(member)}
                  {member.is_me && (
                    <span className="font-normal text-foreground/80">
                      {" "}
                      (You)
                    </span>
                  )}
                  <span className="ml-2 text-sm font-normal text-foreground/80">
                    {member.attendee_type === "children" ? "Child" : "Adult"}
                  </span>
                </span>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-semibold",
                    member.checked_in
                      ? "bg-primary text-primary-foreground"
                      : "bg-brand-tint text-primary"
                  )}
                >
                  <Icon
                    icon={
                      member.checked_in
                        ? "mingcute:check-line"
                        : "mingcute:check-circle-line"
                    }
                    className="size-3.5"
                  />
                  {member.checked_in ? "Checked in" : "Registered"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {(cancelled || past) && (
        <p className="flex items-center gap-2 text-sm text-foreground/80">
          <Icon
            icon="mingcute:information-line"
            className="size-4 shrink-0"
            aria-hidden
          />
          {closedReason}
        </p>
      )}
    </section>
  )
}

function Message({
  icon,
  tone = "default",
  children,
}: {
  icon: string
  tone?: "default" | "danger"
  children: string
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 text-base",
        tone === "danger" ? "text-destructive" : "text-foreground/80"
      )}
    >
      <Icon icon={icon} className="size-5 shrink-0" aria-hidden />
      {children}
    </p>
  )
}
