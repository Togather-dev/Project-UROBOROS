import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import PageLayout from "@/components/layout/page-layout"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { EventForm, FormNotice } from "@/features/events/components/event-form"
import {
  EventFormSkeleton,
  EventPageNotice,
} from "@/features/events/components/event-page-notice"
import {
  useCanEditEventQuery,
  useCreateEvent,
  useCreateEventSeries,
  useEvent,
  useEventVolunteers,
  useUpdateEvent,
} from "@/features/events/hooks/use-events"
import {
  EMPTY_EVENT_FORM,
  type EventFormValues,
} from "@/features/events/schemas/event.schema"
import type { EventDetail } from "@/features/events/types/event.types"
import {
  eventToFormValues,
  toEventFields,
  toRecurrenceJson,
} from "@/features/events/utils/event.utils"
import { eventPaths } from "@/features/events/utils/event-paths"
import type {
  ImageSelection,
  PersonOption,
} from "@/features/ministries/types/ministry.types"
import { PERMISSIONS } from "@/features/permissions/constants"
import { usePermissionChecker } from "@/features/permissions/hooks/use-permissions"
import { useLeaveGuard } from "@/hooks/use-leave-guard"

/** `/events/new` and `/events/:eventId/edit`. */
export default function EventFormPage() {
  const { eventId } = useParams()
  const permissions = usePermissionChecker()
  const event = useEvent(eventId)
  const access = useCanEditEventQuery(eventId)
  const volunteers = useEventVolunteers(eventId)

  const back = event.data
    ? { to: eventPaths.event(event.data), label: "Back to the event" }
    : { to: eventPaths.list, label: "Back to events" }

  const content = (() => {
    if (!eventId) {
      if (permissions.isLoading) return <EventFormSkeleton />
      if (!permissions.can(PERMISSIONS.createEvents)) {
        return (
          <EventPageNotice
            icon="mingcute:lock-line"
            title="You can't create events"
            description="Ask an admin for the “Create and edit own events” permission."
          />
        )
      }
      return <CreateEvent />
    }

    if (event.isPending || access.isPending || volunteers.isPending) {
      return <EventFormSkeleton />
    }
    if (event.isError || !event.data) {
      return (
        <EventPageNotice
          icon="mingcute:calendar-2-line"
          title="This event is no longer available"
          description="It may have been deleted, or it isn't shared with you."
        />
      )
    }
    if (!access.data) {
      return (
        <EventPageNotice
          icon="mingcute:lock-line"
          title="You can't edit this event"
          description={
            event.data.cancelled_at
              ? "It was cancelled, so it can't be changed."
              : "Only its organiser and people who manage all events can."
          }
        />
      )
    }
    return <EditEvent event={event.data} volunteers={volunteers.data ?? []} />
  })()

  return (
    <PageLayout
      title={eventId ? "Configure Event" : "Create Event"}
      description={
        eventId ? "Update the event's details" : "Schedule an upcoming event"
      }
      back={back}
      contentClassName="p-0 md:p-0"
    >
      {content}
    </PageLayout>
  )
}

/** Unsaved work asks before leaving; a save lets the page go. */
function useFormGuard(isPending: boolean) {
  const [dirty, setDirty] = useState(false)
  const guard = useLeaveGuard(dirty && !isPending, {
    title: "Discard changes?",
    description: "Your changes won't be saved.",
    confirmText: "Discard",
  })
  return { setDirty, guard }
}

function CreateEvent() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const create = useCreateEvent()
  const createSeries = useCreateEventSeries()
  const isPending = create.isPending || createSeries.isPending
  const { setDirty, guard } = useFormGuard(isPending)

  const submit = (values: EventFormValues, image: ImageSelection) => {
    const fields = toEventFields(values)
    const leave = (to: string) => {
      guard.allowLeave()
      navigate(to)
    }

    if (values.recurrence) {
      createSeries.mutate(
        { fields, image, recurrence: toRecurrenceJson(values.recurrence) },
        { onSuccess: () => leave(`/events?month=${fields.date.slice(0, 7)}`) }
      )
      return
    }
    create.mutate(
      { fields, image, volunteerIds: values.volunteers, userId: user!.id },
      { onSuccess: (id) => leave(eventPaths.event({ id, date: fields.date })) }
    )
  }

  return (
    <>
      <EventForm
        mode={{ kind: "create" }}
        defaultValues={EMPTY_EVENT_FORM}
        allowRepeat
        submitLabel="Create Event"
        pendingLabel="Creating…"
        isPending={isPending}
        onCancel={() => navigate(eventPaths.list)}
        onDirtyChange={setDirty}
        onSubmit={submit}
      />
      <ConfirmDialog {...guard.confirmProps} />
    </>
  )
}

function EditEvent({
  event,
  volunteers,
}: {
  event: EventDetail
  volunteers: PersonOption[]
}) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const update = useUpdateEvent()
  const { setDirty, guard } = useFormGuard(update.isPending)
  const savedIds = volunteers.map((person) => person.id)

  const submit = (values: EventFormValues, image: ImageSelection) => {
    const fields = toEventFields(values)
    // Without a start time there are no volunteers.
    const chosen = new Set(values.has_time ? values.volunteers : [])
    update.mutate(
      {
        eventId: event.id,
        fields,
        image,
        addVolunteerIds: [...chosen].filter((id) => !savedIds.includes(id)),
        removeVolunteerIds: savedIds.filter((id) => !chosen.has(id)),
        userId: user!.id,
      },
      {
        onSuccess: () => {
          guard.allowLeave()
          navigate(eventPaths.event({ id: event.id, date: fields.date }))
        },
      }
    )
  }

  return (
    <>
      <EventForm
        mode={{ kind: "edit", savedDate: event.date }}
        defaultValues={eventToFormValues(event, savedIds)}
        savedImagePath={event.image_url}
        currentVolunteers={volunteers}
        notice={
          event.series_id && (
            <FormNotice icon="mingcute:repeat-line">
              <p className="font-semibold">Part of a recurring series</p>
              <p className="text-muted-foreground">
                Changes here apply to this event only. To change every upcoming
                event, use "Edit entire series" from the event's menu.
              </p>
            </FormNotice>
          )
        }
        submitLabel="Save Event"
        pendingLabel="Saving…"
        isPending={update.isPending}
        onCancel={() => navigate(eventPaths.event(event))}
        onDirtyChange={setDirty}
        onSubmit={submit}
      />
      <ConfirmDialog {...guard.confirmProps} />
    </>
  )
}
