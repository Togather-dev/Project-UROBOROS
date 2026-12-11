import { useMemo } from "react"
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { eventKeys } from "@/features/events/hooks/events-keys"
import {
  cancelEvent,
  canEditEvent,
  canManageEventAttendance,
  createEvent,
  createEventSeries,
  deleteEvent,
  getEvent,
  getEventCategories,
  getQuickAccessEvents,
  getEvents,
  getEventSeries,
  getEventVolunteers,
  getMyEventMarks,
  getVolunteerCandidates,
  previewEventSeriesUpdate,
  updateEvent,
  updateEventSeries,
} from "@/features/events/services/events.service"
import type {
  EventFilter,
  SeriesUpdateInput,
} from "@/features/events/types/event.types"
import { ministryKeys } from "@/features/ministries/hooks/ministries-keys"
import { useCoordinatedMinistries } from "@/features/ministries/hooks/use-ministry-access"
import { getAllMinistries } from "@/features/ministries/services/ministries.service"
import type { Ministry } from "@/features/ministries/types/ministry.types"
import { PERMISSIONS } from "@/features/permissions/constants"
import { useMyPermissions } from "@/features/permissions/hooks/use-permissions"
import { getErrorMessage } from "@/lib/errors"

function showError(title: string) {
  return (error: unknown) =>
    toast.add({ title, description: getErrorMessage(error), type: "error" })
}

export function useEvents(
  range: { from: string; to: string },
  filter: EventFilter
) {
  const { user } = useAuth()
  const userId = user?.id
  return useQuery({
    queryKey: eventKeys.list(range, filter, userId),
    queryFn: () => getEvents({ ...range, filter, userId: userId! }),
    enabled: Boolean(userId),
    // Keep the old month on screen while the next one loads.
    placeholderData: keepPreviousData,
  })
}

/** "You're registered" and "Volunteering" marks for the agenda's rows. */
export function useMyEventMarks(eventIds: string[]) {
  const { user } = useAuth()
  const userId = user?.id
  return useQuery({
    queryKey: eventKeys.marks(eventIds, userId),
    queryFn: () => getMyEventMarks(eventIds, userId!),
    enabled: Boolean(userId) && eventIds.length > 0,
    placeholderData: keepPreviousData,
  })
}

/** One event. Null when it was deleted or isn't shared with the user. */
export function useEvent(eventId: string | null | undefined) {
  return useQuery({
    queryKey: eventKeys.detail(eventId ?? ""),
    queryFn: () => getEvent(eventId!),
    enabled: Boolean(eventId),
  })
}

/** Whether the user may edit the event; false for a cancelled one. */
export function useCanEditEventQuery(eventId: string | undefined) {
  const { user } = useAuth()
  return useQuery({
    queryKey: eventKeys.canEdit(eventId ?? "", user?.id),
    queryFn: () => canEditEvent(eventId!),
    enabled: Boolean(eventId && user?.id),
  })
}

/** Fails closed: false while loading. */
export function useCanEditEvent(eventId: string | undefined) {
  return useCanEditEventQuery(eventId).data ?? false
}

/**
 * Whether the user runs this event's list: they hold "Manage attendance for
 * all events", or "…for assigned events" and created, coordinate or
 * volunteer at it. Fails closed.
 */
export function useCanManageEventAttendance(eventId: string | undefined) {
  const { user } = useAuth()
  const { data } = useQuery({
    queryKey: eventKeys.canManageAttendance(eventId ?? "", user?.id),
    queryFn: () => canManageEventAttendance(eventId!),
    enabled: Boolean(eventId && user?.id),
  })
  return data ?? false
}

export function useEventCategories() {
  return useQuery({
    queryKey: eventKeys.categories(),
    queryFn: getEventCategories,
    staleTime: 5 * 60 * 1000,
  })
}

/** The saved events behind Event Name's dropdown, fetched once it opens. */
export function useQuickAccessEvents(enabled: boolean) {
  return useQuery({
    queryKey: eventKeys.quickAccess(),
    queryFn: getQuickAccessEvents,
    staleTime: 5 * 60 * 1000,
    enabled,
  })
}

export function useVolunteerCandidates(
  ministryId: string | null,
  enabled = true
) {
  return useQuery({
    queryKey: eventKeys.volunteerCandidates(ministryId),
    queryFn: () => getVolunteerCandidates(ministryId),
    enabled,
  })
}

export function useEventVolunteers(eventId: string | undefined) {
  return useQuery({
    queryKey: eventKeys.volunteers(eventId ?? ""),
    queryFn: () => getEventVolunteers(eventId!),
    enabled: Boolean(eventId),
  })
}

/**
 * Ministries a private event can belong to: every ministry for holders of
 * "Manage all events", otherwise the ones the user coordinates. Mirrors
 * `private.can_use_event_ministry`.
 */
export function useEventMinistries() {
  const { user } = useAuth()
  const permissions = useMyPermissions()
  const known = Boolean(permissions.data)
  const canUseAll = permissions.data?.has(PERMISSIONS.manageAllEvents) ?? false

  const coordinated = useCoordinatedMinistries(known && !canUseAll)
  const all = useQuery({
    queryKey: ministryKeys.allMinistries(),
    queryFn: getAllMinistries,
    enabled: Boolean(user?.id) && known && canUseAll,
  })
  const active = canUseAll ? all : coordinated

  const ministries = useMemo<Ministry[]>(
    () =>
      canUseAll
        ? (all.data ?? [])
        : (coordinated.data ?? []).flatMap((row) =>
            row.ministry ? [row.ministry] : []
          ),
    [canUseAll, all.data, coordinated.data]
  )

  return {
    ministries,
    isPending: permissions.isPending || (known && active.isPending),
  }
}

function useInvalidateEvents() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: eventKeys.all })
}

export function useCreateEvent() {
  const invalidate = useInvalidateEvents()
  return useMutation({
    mutationFn: createEvent,
    onSuccess: () => toast.add({ title: "Event created", type: "success" }),
    onError: showError("Couldn't create event"),
    onSettled: invalidate,
  })
}

export function useCreateEventSeries() {
  const invalidate = useInvalidateEvents()
  return useMutation({
    mutationFn: createEventSeries,
    onSuccess: () =>
      toast.add({ title: "Recurring events created", type: "success" }),
    onError: showError("Couldn't create the events"),
    onSettled: invalidate,
  })
}

export function useUpdateEvent() {
  const invalidate = useInvalidateEvents()
  return useMutation({
    mutationFn: updateEvent,
    onSuccess: () => toast.add({ title: "Event updated", type: "success" }),
    onError: showError("Couldn't update event"),
    onSettled: invalidate,
  })
}

export function useCancelEvent() {
  const invalidate = useInvalidateEvents()
  return useMutation({
    mutationFn: cancelEvent,
    onSuccess: () => toast.add({ title: "Event cancelled", type: "success" }),
    onError: showError("Couldn't cancel event"),
    onSettled: invalidate,
  })
}

export function useDeleteEvent() {
  const invalidate = useInvalidateEvents()
  return useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => toast.add({ title: "Event deleted", type: "success" }),
    onError: showError("Couldn't delete event"),
    onSettled: invalidate,
  })
}

/** The series' rule and shared details. Null for anyone who can't manage it. */
export function useEventSeries(seriesId: string | undefined) {
  return useQuery({
    queryKey: eventKeys.series(seriesId ?? ""),
    queryFn: () => getEventSeries(seriesId!),
    enabled: Boolean(seriesId),
  })
}

export function useSeriesPreview(input: SeriesUpdateInput | null) {
  return useQuery({
    queryKey: input ? eventKeys.seriesPreview(input) : eventKeys.all,
    queryFn: () => previewEventSeriesUpdate(input!),
    enabled: Boolean(input),
    staleTime: 0,
    // Keep the last preview on screen while a switch change reloads it.
    placeholderData: keepPreviousData,
  })
}

export function useUpdateEventSeries() {
  const invalidate = useInvalidateEvents()
  return useMutation({
    mutationFn: updateEventSeries,
    onSuccess: () => toast.add({ title: "Series updated", type: "success" }),
    onError: showError("Couldn't update series"),
    onSettled: invalidate,
  })
}
