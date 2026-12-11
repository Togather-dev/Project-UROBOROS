import { getMyFamilyId } from "@/features/events/services/events.service"
import type {
  AttendanceFamily,
  AttendeeType,
  RecordList,
} from "@/features/events/types/attendance.types"
import { PermissionDeniedError } from "@/lib/errors"
import { supabase } from "@/lib/supabase"

/** Throws when RLS filtered out every row of an update or delete. */
function assertAffected(rows: unknown[] | null) {
  if (!rows || rows.length === 0) {
    throw new PermissionDeniedError(
      "You don't have permission to change this event's attendance."
    )
  }
}

const withSearch = (search: string | undefined) => {
  const trimmed = search?.trim()
  return trimmed ? { p_search: trimmed } : {}
}

// ---------------------------------------------------------------------------
// The signed-in user's household
// ---------------------------------------------------------------------------

export type HouseholdMember = {
  attendee_id: string
  attendee_type: AttendeeType
  first_name: string
  last_name: string
  mobile_number: string | null
  is_me: boolean
  /** Already on the event's list. */
  registered: boolean
  /** Marked present: can't be taken off the list from here. */
  checked_in: boolean
}

/**
 * Everyone in the user's household for one event, registered or not. Null
 * when the user has no household, so they can't register anyone.
 */
export async function getHousehold(
  eventId: string,
  userId: string
): Promise<HouseholdMember[] | null> {
  const familyId = await getMyFamilyId(userId)
  if (!familyId) return null

  const args = { p_event_id: eventId, p_family_id: familyId }
  const [parents, children, registered] = await Promise.all([
    supabase.rpc("get_available_parents", args),
    supabase.rpc("get_available_children", args),
    supabase.rpc("get_registered_family_members", args),
  ])
  if (parents.error) throw parents.error
  if (children.error) throw children.error
  if (registered.error) throw registered.error

  // Present members are locked. Matched on the person, not the row's
  // family_id: a registration made before two families were linked still
  // carries the old family's id.
  const registeredIds = registered.data.map((member) => member.id)
  let checkedIn = new Set<string | null>()
  if (registeredIds.length > 0) {
    const { data, error } = await supabase
      .from("attendance")
      .select("attendee_id")
      .eq("event_id", eventId)
      .eq("attended", true)
      .in("attendee_id", registeredIds)
    if (error) throw error
    checkedIn = new Set(data.map((row) => row.attendee_id))
  }

  return [
    ...registered.data.map((member) => ({
      attendee_id: member.id,
      attendee_type: (member.attendee_type === "children"
        ? "children"
        : "parents") as AttendeeType,
      first_name: member.first_name ?? "",
      last_name: member.last_name ?? "",
      mobile_number: member.mobile_number,
      is_me: member.is_me,
      registered: true,
      checked_in: checkedIn.has(member.id),
    })),
    ...parents.data.map((parent) => ({
      attendee_id: parent.id,
      attendee_type: "parents" as const,
      first_name: parent.first_name ?? "",
      last_name: parent.last_name ?? "",
      mobile_number: parent.mobile_number,
      is_me: parent.is_me,
      registered: false,
      checked_in: false,
    })),
    ...children.data.map((child) => ({
      attendee_id: child.id,
      attendee_type: "children" as const,
      first_name: child.first_name ?? "",
      last_name: child.last_name ?? "",
      mobile_number: null,
      is_me: false,
      registered: false,
      checked_in: false,
    })),
  ]
}

/**
 * Adds and removes household members. Registering never marks anyone
 * present: that's done by scanning the check-in code or by the organisers.
 */
export async function saveRegistration({
  eventId,
  userId,
  add,
  remove,
}: {
  eventId: string
  userId: string
  add: HouseholdMember[]
  remove: string[]
}) {
  const familyId = await getMyFamilyId(userId)
  if (!familyId) throw new Error("Add your family to your profile first.")

  if (add.length > 0) {
    const { error } = await supabase.from("attendance").insert(
      add.map((member) => ({
        event_id: eventId,
        attendee_id: member.attendee_id,
        attendee_type: member.attendee_type,
        first_name: member.first_name,
        last_name: member.last_name,
        mobile_number: member.mobile_number,
        family_id: familyId,
        registered_by: userId,
        attended: null,
      }))
    )
    if (error) throw error
  }

  if (remove.length > 0) {
    const { error } = await supabase
      .from("attendance")
      .delete()
      .eq("event_id", eventId)
      .in("attendee_id", remove)
    if (error) throw error
  }
}

// ---------------------------------------------------------------------------
// The organisers' list
// ---------------------------------------------------------------------------

/**
 * Every family on the event's list, each with its members who aren't on it
 * yet. Needs attendance access for the event.
 */
export async function getEventAttendance(eventId: string, search?: string) {
  const { data, error } = await supabase.rpc("get_event_attendance", {
    p_event_id: eventId,
    ...withSearch(search),
  })
  if (error) throw error
  return (data ?? []) as unknown as AttendanceFamily[]
}

export async function markPresent(attendanceId: string, time: string) {
  const { data, error } = await supabase
    .from("attendance")
    .update({ attended: true, time_attended: time })
    .eq("id", attendanceId)
    .select("id")
  if (error) throw error
  assertAffected(data)
}

/** Absent clears both times: an absent person can't have come or gone. */
export async function markAbsent(attendanceId: string) {
  const { data, error } = await supabase
    .from("attendance")
    .update({ attended: false, time_attended: null, time_out: null })
    .eq("id", attendanceId)
    .select("id")
  if (error) throw error
  assertAffected(data)
}

/** Sets the arrival and leaving times (ISO, or null to clear). */
export async function setAttendanceTimes({
  attendanceId,
  timeIn,
  timeOut,
}: {
  attendanceId: string
  timeIn: string | null
  timeOut: string | null
}) {
  const { data, error } = await supabase
    .from("attendance")
    .update({
      time_attended: timeIn,
      time_out: timeOut,
      ...(timeIn ? { attended: true } : {}),
    })
    .eq("id", attendanceId)
    .select("id")
  if (error) throw error
  assertAffected(data)
}

export async function removeFromAttendance(attendanceId: string) {
  const { data, error } = await supabase
    .from("attendance")
    .delete()
    .eq("id", attendanceId)
    .select("id")
  if (error) throw error
  assertAffected(data)
}

export type AttendeeToAdd = {
  /** Null for someone first typed in by hand at an earlier event. */
  attendee_id: string | null
  attendee_type: AttendeeType
  first_name: string
  last_name: string
  mobile_number: string | null
  family_id: string | null
}

/** Adds people from the parish records, marked present now. */
export async function addAttendees({
  eventId,
  userId,
  people,
}: {
  eventId: string
  userId: string
  people: AttendeeToAdd[]
}) {
  if (people.length === 0) return
  const now = new Date().toISOString()
  const { error } = await supabase.from("attendance").insert(
    people.map((person) => ({
      ...person,
      event_id: eventId,
      registered_by: userId,
      attended: true,
      time_attended: now,
    }))
  )
  // Already on the list (another organiser was quicker): nothing to add.
  if (error && error.code !== "23505") throw error
}

/**
 * People typed in by hand: one new family, marked present now. The whole
 * name goes in `first_name`, as v2 stores it.
 */
export async function addPeopleByHand({
  eventId,
  userId,
  people,
}: {
  eventId: string
  userId: string
  people: {
    type: AttendeeType
    name: string
    mobile: string
  }[]
}) {
  const familyId = crypto.randomUUID()
  const now = new Date().toISOString()
  const { error } = await supabase.from("attendance").insert(
    people.map((person) => ({
      event_id: eventId,
      family_id: familyId,
      registered_by: userId,
      attendee_id: null,
      attendee_type: person.type,
      first_name: person.name,
      last_name: "",
      mobile_number: person.type === "parents" ? person.mobile || null : null,
      attended: true,
      time_attended: now,
    }))
  )
  if (error) throw error
}

/**
 * Parish records not on the list yet, by whole family: one member matching
 * the search brings back their family.
 */
export async function getRecordList(eventId: string, search?: string) {
  const { data, error } = await supabase.rpc("get_record_list_by_family", {
    p_event_id: eventId,
    ...withSearch(search),
  })
  if (error) throw error
  return (data ?? { parents: [], children: [] }) as unknown as RecordList
}

/**
 * People who came to the last 3 earlier events with this event's name, one
 * row per person (their latest visit).
 */
export async function getPreviousAttendees(eventId: string, search?: string) {
  const { data, error } = await supabase.rpc("get_previous_event_attendees", {
    p_event_id: eventId,
    ...withSearch(search),
  })
  if (error) throw error
  return data ?? []
}

/**
 * Downloads the attendance sheet from the `download-attendance-sheet` edge
 * function. `fetch` rather than `functions.invoke`, which would read the xlsx
 * bytes as text.
 */
export async function downloadAttendanceSheet(eventId: string) {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

  const response = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/download-attendance-sheet`,
    {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${session?.access_token ?? anonKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ eventId }),
    }
  )

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string
    } | null
    throw new Error(body?.error ?? "Couldn't download the attendance sheet.")
  }

  const match = response.headers
    .get("Content-Disposition")
    ?.match(/filename="?([^"]+)"?/)
  const blob = await response.blob()
  saveBlob(blob, match?.[1] ?? "attendance-sheet.xlsx")
}

/** Hands a file to the browser's download. */
export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
