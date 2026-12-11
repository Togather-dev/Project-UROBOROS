import { Icon } from "@iconify/react"
import { Link } from "react-router-dom"

import { UserAvatar } from "@/components/common/UserAvatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useEventVolunteers } from "@/features/events/hooks/use-events"
import { eventPaths } from "@/features/events/utils/event-paths"
import { fullName } from "@/lib/format"

/** The volunteers assigned to the event, one row each. */
export function EventVolunteers({
  eventId,
  canEdit,
}: {
  eventId: string
  canEdit: boolean
}) {
  const { data, isPending, isError } = useEventVolunteers(eventId)

  return (
    <section aria-labelledby="volunteers" className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="volunteers" className="text-lg font-bold text-primary">
          List of Assigned Volunteer(s)
        </h3>
        {canEdit && (
          <Button
            variant="outline"
            className="border-brand-outline text-base text-primary hover:bg-brand-surface"
            render={<Link to={eventPaths.edit(eventId)} />}
            nativeButton={false}
          >
            <Icon icon="mingcute:edit-2-line" className="size-5" />
            Assign Volunteers
          </Button>
        )}
      </div>
      <div className="rounded-xl border border-brand-outline bg-white">
        {isPending ? (
          <div className="flex flex-col gap-2 p-3">
            <Skeleton className="h-10 w-56" />
            <Skeleton className="h-10 w-48" />
          </div>
        ) : isError ? (
          <p className="px-3 py-2.5 text-base text-destructive">
            We couldn't load the volunteers. Please reload the page.
          </p>
        ) : data.length === 0 ? (
          <p className="flex items-center gap-3 px-3 py-2.5 text-base text-foreground/80">
            <Icon
              icon="mingcute:hand-heart-line"
              className="size-5 shrink-0"
              aria-hidden
            />
            No volunteers assigned.
          </p>
        ) : (
          <ul className="divide-y divide-brand-outline/70">
            {data.map((person) => (
              <li key={person.id} className="flex items-center gap-3 px-3 py-2">
                <UserAvatar person={person} size="sm" />
                <span className="min-w-0 truncate text-base font-semibold text-primary">
                  {fullName(person)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
