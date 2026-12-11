import type {
  EventFilter,
  RecurrenceJson,
  SeriesUpdateInput,
} from "@/features/events/types/event.types"
import type { ImageSelection } from "@/features/ministries/types/ministry.types"
import { PermissionDeniedError } from "@/lib/errors"
import { getFileExtension, slugifyFileName } from "@/lib/format"
import { uploadFile } from "@/lib/storage"
import { supabase } from "@/lib/supabase"
import type { Json } from "@/types/database"

const EVENT_SELECT =
  "*, ministry:ministries(id, ministry_name, image_url), creator:profiles!events_created_by_fkey(first_name, last_name)" as const

const IMAGE_FOLDER = "event_images"

/** Throws when RLS filtered out every row of an update or delete. */
function assertAffected(rows: unknown[] | null, message: string) {
  if (!rows || rows.length === 0) throw new PermissionDeniedError(message)
}

/**
 * The bucket path stored in `image_url`: stock banners and the saved banner
 * already have one, an upload is stored first.
 */
export async function resolveEventImagePath(image: ImageSelection) {
  if (image.kind === "path") return image.path

  const base = slugifyFileName(image.file.name.replace(/\.[^/.]+$/, ""))
  const ext = getFileExtension(image.file.name) ?? "jpg"
  return uploadFile({
    path: `${IMAGE_FOLDER}/${base}-${Date.now()}.${ext}`,
    file: image.file,
    contentType: image.file.type || undefined,
  })
}

// ---------------------------------------------------------------------------
// Reading events
// ---------------------------------------------------------------------------

/**
 * Events between two dates, oldest first, events without a time first in
 * their day. RLS decides which private events the user sees.
 */
export async function getEvents({
  from,
  to,
  filter,
  userId,
}: {
  from: string
  to: string
  filter: EventFilter
  userId: string
}) {
  let query = supabase
    .from("events")
    .select(EVENT_SELECT)
    .gte("date", from)
    .lte("date", to)

  switch (filter) {
    case "ministries": {
      // Ministries the user coordinates or belongs to through a group.
      const [coordinated, memberships] = await Promise.all([
        supabase
          .from("ministry_coordinators")
          .select("ministry_id")
          .eq("coordinator_id", userId),
        supabase
          .from("group_members")
          .select("group:groups(ministry_id)")
          .eq("user_id", userId),
      ])
      if (coordinated.error) throw coordinated.error
      if (memberships.error) throw memberships.error

      const ids = new Set([
        ...coordinated.data.flatMap((row) => row.ministry_id ?? []),
        ...memberships.data.flatMap((row) => row.group?.ministry_id ?? []),
      ])
      query = query.in("ministry_id", [...ids])
      break
    }
    case "created":
      query = query.eq("created_by", userId)
      break
    case "assigned": {
      const { data, error } = await supabase
        .from("event_volunteers")
        .select("event_id")
        .eq("volunteer_id", userId)
      if (error) throw error
      query = query.in(
        "id",
        data.flatMap((row) => row.event_id ?? [])
      )
      break
    }
    case "all":
      break
  }

  const { data, error } = await query
    .order("date")
    .order("time", { nullsFirst: true })
    .order("name")

  if (error) throw error
  return data
}

/** One event. Null when it was deleted or RLS hides it. */
export async function getEvent(eventId: string) {
  const { data, error } = await supabase
    .from("events")
    .select(EVENT_SELECT)
    .eq("id", eventId)
    .maybeSingle()

  if (error) throw error
  return data
}

/**
 * Which of these events the signed-in user's family is registered for, and
 * which they volunteer at: the quiet marks on the agenda rows.
 */
export async function getMyEventMarks(eventIds: string[], userId: string) {
  if (eventIds.length === 0) {
    return { registered: new Set<string>(), volunteering: new Set<string>() }
  }

  const familyId = await getMyFamilyId(userId)
  const [registrations, assignments] = await Promise.all([
    familyId
      ? supabase
          .from("attendance")
          .select("event_id")
          .eq("family_id", familyId)
          .in("event_id", eventIds)
      : Promise.resolve({ data: [], error: null }),
    supabase
      .from("event_volunteers")
      .select("event_id")
      .eq("volunteer_id", userId)
      .in("event_id", eventIds),
  ])
  if (registrations.error) throw registrations.error
  if (assignments.error) throw assignments.error

  return {
    registered: new Set(registrations.data.map((row) => row.event_id)),
    volunteering: new Set(
      assignments.data.flatMap((row) => row.event_id ?? [])
    ),
  }
}

/** The family of the signed-in user, or null when they haven't set one up. */
export async function getMyFamilyId(userId: string) {
  const { data, error } = await supabase
    .from("parents")
    .select("family_id")
    .eq("parishioner_id", userId)
    .maybeSingle()

  if (error) throw error
  return data?.family_id ?? null
}

/**
 * Staging's "quick access events": saved regular events (Sunday Mass…) that
 * fill in the create form's name, visibility, time and category.
 */
export async function getQuickAccessEvents() {
  const { data, error } = await supabase
    .from("quick_access_events")
    .select("id, event_name, event_time, event_category, event_visibility")
    .order("event_name")

  if (error) throw error
  return data
}

export type QuickAccessEvent = Awaited<
  ReturnType<typeof getQuickAccessEvents>
>[number]

export async function getEventCategories() {
  const { data, error } = await supabase
    .from("event_categories")
    .select("id, name")
    .not("name", "is", null)
    .order("name")

  if (error) throw error
  return data.flatMap((row) =>
    row.name ? [{ id: row.id, name: row.name }] : []
  )
}

/**
 * People who can volunteer. The RPC scopes the pool: pass the ministry for a
 * private event; for a public one admins get every staff account and others
 * the coordinators and "Volunteers" members of the ministries they run.
 */
export async function getVolunteerCandidates(ministryId: string | null) {
  const { data, error } = await supabase.rpc(
    "get_volunteer_candidates",
    ministryId ? { p_ministry_id: ministryId } : {}
  )
  if (error) throw error
  return data
}

/** The event's volunteers, shaped like the candidates. */
export async function getEventVolunteers(eventId: string) {
  const { data, error } = await supabase
    .from("event_volunteers")
    .select(
      "volunteer:profiles!volunteer_id(id, first_name, last_name, profile_picture_url, role, mobile_number)"
    )
    .eq("event_id", eventId)

  if (error) throw error
  return data.flatMap((row) => (row.volunteer ? [row.volunteer] : []))
}

export async function canEditEvent(eventId: string) {
  const { data, error } = await supabase.rpc("can_edit_event", {
    p_event_id: eventId,
  })
  if (error) throw error
  return data
}

export async function canManageEventAttendance(eventId: string) {
  const { data, error } = await supabase.rpc("can_manage_event_attendance", {
    p_event_id: eventId,
  })
  if (error) throw error
  return data
}

// ---------------------------------------------------------------------------
// Writing events
// ---------------------------------------------------------------------------

export type EventFields = {
  name: string
  description: string | null
  category: string
  visibility: "public" | "private"
  ministry_id: string | null
  requires_attendance: boolean
  /** "yyyy-MM-dd". */
  date: string
  /** "HH:mm:ss" or null. */
  time: string | null
}

async function addVolunteers(
  eventId: string,
  volunteerIds: string[],
  assignerId: string
) {
  if (volunteerIds.length === 0) return
  const { error } = await supabase.from("event_volunteers").insert(
    volunteerIds.map((volunteer_id) => ({
      event_id: eventId,
      volunteer_id,
      assigner_id: assignerId,
    }))
  )
  if (error) throw error
}

/**
 * Creates one event, then assigns its volunteers. Not transactional: if the
 * volunteers fail the event still exists, and the error says so.
 */
export async function createEvent({
  fields,
  image,
  volunteerIds,
  userId,
}: {
  fields: EventFields
  image: ImageSelection
  volunteerIds: string[]
  userId: string
}) {
  const image_url = await resolveEventImagePath(image)
  const { data, error } = await supabase
    .from("events")
    .insert({ ...fields, image_url, created_by: userId })
    .select("id")
    .single()
  if (error) throw error

  try {
    await addVolunteers(data.id, volunteerIds, userId)
  } catch {
    throw new Error(
      "The event was created, but its volunteers couldn't be added. Edit the event to try again."
    )
  }
  return data.id
}

/**
 * Creates every occurrence of a repeating event in one server transaction.
 * Occurrences start without volunteers. Returns the series id.
 */
export async function createEventSeries({
  fields,
  image,
  recurrence,
}: {
  fields: EventFields
  image: ImageSelection
  recurrence: RecurrenceJson
}) {
  const image_url = await resolveEventImagePath(image)
  const { data, error } = await supabase.rpc("create_event_series", {
    p_name: fields.name,
    p_visibility: fields.visibility,
    p_requires_attendance: fields.requires_attendance,
    p_image_url: image_url ?? "",
    p_start_date: fields.date,
    p_recurrence: recurrence as unknown as Json,
    p_description: fields.description ?? undefined,
    p_category: fields.category,
    p_ministry_id: fields.ministry_id ?? undefined,
    p_time: fields.time ?? undefined,
  })
  if (error) throw error
  return data
}

/**
 * Saves one event and reconciles its volunteers. Not transactional: a later
 * step failing leaves the earlier ones applied.
 */
export async function updateEvent({
  eventId,
  fields,
  image,
  addVolunteerIds,
  removeVolunteerIds,
  userId,
}: {
  eventId: string
  fields: EventFields
  image: ImageSelection
  addVolunteerIds: string[]
  removeVolunteerIds: string[]
  userId: string
}) {
  const image_url = await resolveEventImagePath(image)
  const { data, error } = await supabase
    .from("events")
    .update({ ...fields, image_url })
    .eq("id", eventId)
    .select("id")
  if (error) throw error
  assertAffected(data, "You don't have permission to edit this event.")

  await addVolunteers(eventId, addVolunteerIds, userId)

  if (removeVolunteerIds.length > 0) {
    const { error: removeError } = await supabase
      .from("event_volunteers")
      .delete()
      .eq("event_id", eventId)
      .in("volunteer_id", removeVolunteerIds)
    if (removeError) throw removeError
  }
}

/**
 * Closes registration and check-in for an upcoming event; its records stay.
 * Needs "Manage all events".
 */
export async function cancelEvent(eventId: string) {
  const { error } = await supabase.rpc("cancel_event", { p_event_id: eventId })
  if (error) throw error
}

/**
 * Only "Manage all events" may delete, and only an event nobody registered
 * for or attended (the foreign key raises 23503 otherwise).
 */
export async function deleteEvent(eventId: string) {
  const { data, error } = await supabase
    .from("events")
    .delete()
    .eq("id", eventId)
    .select("id")
  if (error?.code === "23503") {
    throw new Error(
      "This event has registrations or attendance, so it can't be deleted. Cancel it instead."
    )
  }
  if (error) throw error
  assertAffected(data, "You don't have permission to delete this event.")
}

// ---------------------------------------------------------------------------
// Series
// ---------------------------------------------------------------------------

/** The series' rule and shared details. Only its managers can read it. */
export async function getEventSeries(seriesId: string) {
  const { data, error } = await supabase
    .from("event_series")
    .select("*")
    .eq("id", seriesId)
    .maybeSingle()
  if (error) throw error
  return data
}

function seriesArgs(input: SeriesUpdateInput) {
  return {
    p_series_id: input.seriesId,
    p_changes: input.changes as unknown as Json,
    p_overwrite_customized: input.overwriteCustomized,
    ...(input.recurrence
      ? { p_recurrence: input.recurrence as unknown as Json }
      : {}),
  }
}

/** What a series edit would do to each upcoming event, without doing it. */
export async function previewEventSeriesUpdate(input: SeriesUpdateInput) {
  const { data, error } = await supabase.rpc(
    "preview_event_series_update",
    seriesArgs(input)
  )
  if (error) throw error
  return data
}

/**
 * Applies a series edit to its upcoming events in one transaction. A new
 * banner is uploaded first and replaces the preview's placeholder path.
 */
export async function updateEventSeries(
  input: SeriesUpdateInput & { upload?: File }
) {
  const changes = input.upload
    ? {
        ...input.changes,
        image_url:
          (await resolveEventImagePath({
            kind: "upload",
            file: input.upload,
          })) ?? undefined,
      }
    : input.changes
  const { data, error } = await supabase.rpc(
    "update_event_series",
    seriesArgs({ ...input, changes })
  )
  if (error) throw error
  return data[0]
}
