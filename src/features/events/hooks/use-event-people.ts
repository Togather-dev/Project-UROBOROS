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
  addAttendees,
  addPeopleByHand,
  downloadAttendanceSheet,
  getEventAttendance,
  getHousehold,
  getPreviousAttendees,
  getRecordList,
  markAbsent,
  markPresent,
  removeFromAttendance,
  saveRegistration,
  setAttendanceTimes,
} from "@/features/events/services/attendance.service"
import { getErrorMessage } from "@/lib/errors"

function showError(title: string) {
  return (error: unknown) =>
    toast.add({ title, description: getErrorMessage(error), type: "error" })
}

/**
 * Refreshes everything about one event's people, and the agenda's
 * "You're registered" marks.
 */
function useInvalidatePeople(eventId: string) {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: eventKeys.people(eventId) }),
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() }),
    ])
}

// ---------------------------------------------------------------------------
// The signed-in user's household
// ---------------------------------------------------------------------------

/** Null when the user has no household yet. */
export function useHousehold(eventId: string) {
  const { user } = useAuth()
  return useQuery({
    queryKey: eventKeys.household(eventId, user?.id),
    queryFn: () => getHousehold(eventId, user!.id),
    enabled: Boolean(user?.id),
  })
}

export function useSaveRegistration(eventId: string) {
  const { user } = useAuth()
  const invalidate = useInvalidatePeople(eventId)
  return useMutation({
    mutationFn: (
      changes: Omit<
        Parameters<typeof saveRegistration>[0],
        "eventId" | "userId"
      >
    ) => saveRegistration({ ...changes, eventId, userId: user!.id }),
    onSuccess: () =>
      toast.add({ title: "Registration saved", type: "success" }),
    onError: showError("Couldn't save registration"),
    onSettled: invalidate,
  })
}

// ---------------------------------------------------------------------------
// The organisers' list
// ---------------------------------------------------------------------------

export function useEventAttendance(eventId: string, search: string) {
  return useQuery({
    queryKey: eventKeys.attendance(eventId, search),
    queryFn: () => getEventAttendance(eventId, search),
    placeholderData: keepPreviousData,
  })
}

export function useRecordList(eventId: string, search: string, enabled = true) {
  return useQuery({
    queryKey: eventKeys.recordList(eventId, search),
    queryFn: () => getRecordList(eventId, search),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function usePreviousAttendees(
  eventId: string,
  search: string,
  enabled = true
) {
  return useQuery({
    queryKey: eventKeys.previousAttendees(eventId, search),
    queryFn: () => getPreviousAttendees(eventId, search),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useMarkPresent(eventId: string) {
  const invalidate = useInvalidatePeople(eventId)
  return useMutation({
    mutationFn: (attendanceId: string) =>
      markPresent(attendanceId, new Date().toISOString()),
    onError: showError("Couldn't mark present"),
    onSettled: invalidate,
  })
}

export function useMarkAbsent(eventId: string) {
  const invalidate = useInvalidatePeople(eventId)
  return useMutation({
    mutationFn: markAbsent,
    onError: showError("Couldn't mark absent"),
    onSettled: invalidate,
  })
}

export function useSetAttendanceTimes(eventId: string) {
  const invalidate = useInvalidatePeople(eventId)
  return useMutation({
    mutationFn: setAttendanceTimes,
    onSuccess: () => toast.add({ title: "Times saved", type: "success" }),
    onError: showError("Couldn't save the times"),
    onSettled: invalidate,
  })
}

/** Stamps the time someone leaves, keeping when they arrived. */
export function useMarkLeft(eventId: string) {
  const invalidate = useInvalidatePeople(eventId)
  return useMutation({
    mutationFn: ({
      attendanceId,
      timeIn,
    }: {
      attendanceId: string
      timeIn: string | null
    }) =>
      setAttendanceTimes({
        attendanceId,
        timeIn,
        timeOut: new Date().toISOString(),
      }),
    onError: showError("Couldn't time out"),
    onSettled: invalidate,
  })
}

export function useRemoveFromAttendance(eventId: string) {
  const invalidate = useInvalidatePeople(eventId)
  return useMutation({
    mutationFn: removeFromAttendance,
    onSuccess: () =>
      toast.add({ title: "Removed from the list", type: "success" }),
    onError: showError("Couldn't remove them"),
    onSettled: invalidate,
  })
}

const peopleCount = (count: number) =>
  `${count} ${count === 1 ? "person" : "people"} added`

export function useAddAttendees(eventId: string) {
  const { user } = useAuth()
  const invalidate = useInvalidatePeople(eventId)
  return useMutation({
    mutationFn: (people: Parameters<typeof addAttendees>[0]["people"]) =>
      addAttendees({ eventId, userId: user!.id, people }),
    onSuccess: (_, people) =>
      toast.add({ title: peopleCount(people.length), type: "success" }),
    onError: showError("Couldn't add attendee"),
    onSettled: invalidate,
  })
}

export function useAddPeopleByHand(eventId: string) {
  const { user } = useAuth()
  const invalidate = useInvalidatePeople(eventId)
  return useMutation({
    mutationFn: (people: Parameters<typeof addPeopleByHand>[0]["people"]) =>
      addPeopleByHand({ eventId, userId: user!.id, people }),
    onSuccess: (_, people) =>
      toast.add({ title: peopleCount(people.length), type: "success" }),
    onError: showError("Couldn't add record"),
    onSettled: invalidate,
  })
}

export function useDownloadAttendanceSheet() {
  return useMutation({
    mutationFn: downloadAttendanceSheet,
    onError: showError("Couldn't download attendance sheet"),
  })
}
