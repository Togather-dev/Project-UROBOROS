import type {
  EventFilter,
  SeriesUpdateInput,
} from "@/features/events/types/event.types"

export const eventKeys = {
  all: ["events"] as const,
  lists: () => [...eventKeys.all, "list"] as const,
  list: (
    range: { from: string; to: string },
    filter: EventFilter,
    userId: string | undefined
  ) => [...eventKeys.lists(), range.from, range.to, filter, userId] as const,
  marks: (eventIds: string[], userId: string | undefined) =>
    [...eventKeys.lists(), "marks", eventIds.join(","), userId] as const,
  detail: (eventId: string) => [...eventKeys.all, "detail", eventId] as const,
  canEdit: (eventId: string, userId: string | undefined) =>
    [...eventKeys.all, "can-edit", eventId, userId] as const,
  canManageAttendance: (eventId: string, userId: string | undefined) =>
    [...eventKeys.all, "can-manage-attendance", eventId, userId] as const,
  volunteers: (eventId: string) =>
    [...eventKeys.all, "volunteers", eventId] as const,
  volunteerCandidates: (ministryId: string | null) =>
    [...eventKeys.all, "volunteer-candidates", ministryId] as const,
  categories: () => [...eventKeys.all, "categories"] as const,
  quickAccess: () => [...eventKeys.all, "quick-access"] as const,
  series: (seriesId: string) => [...eventKeys.all, "series", seriesId] as const,
  seriesPreview: (input: SeriesUpdateInput) =>
    [...eventKeys.all, "series-preview", input] as const,
  // Everything about one event's people sits under "people", so one
  // invalidation after any change refreshes the list, counts and household.
  people: (eventId: string) => [...eventKeys.all, "people", eventId] as const,
  household: (eventId: string, userId: string | undefined) =>
    [...eventKeys.people(eventId), "household", userId] as const,
  attendance: (eventId: string, search: string) =>
    [...eventKeys.people(eventId), "attendance", search] as const,
  recordList: (eventId: string, search: string) =>
    [...eventKeys.people(eventId), "record-list", search] as const,
  previousAttendees: (eventId: string, search: string) =>
    [...eventKeys.people(eventId), "previous", search] as const,
  qrStatus: (eventId: string) => [...eventKeys.all, "qr", eventId] as const,
}
