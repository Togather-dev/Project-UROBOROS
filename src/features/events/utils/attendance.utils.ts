import { format, parseISO } from "date-fns"

import type {
  AttendanceFamily,
  AttendanceFamilyGroup,
  AttendanceMember,
  AttendancePerson,
  AttendanceStatus,
  RecordList,
  RecordListFamily,
} from "@/features/events/types/attendance.types"
import { fullName } from "@/lib/format"

/**
 * `attended` decides the status; the times only say when someone came and
 * went. Null means nobody has marked them yet (registration leaves it unset).
 */
export function statusOf(member: AttendanceMember): AttendanceStatus {
  if (member.id === null) return "not_added"
  if (member.attended === true) return "present"
  if (member.attended === false) return "absent"
  return "pending"
}

/** "6:52 PM", or null. */
export function formatClock(iso: string | null) {
  return iso ? format(parseISO(iso), "h:mm a") : null
}
/**
 * Each family's people on the list and household members who aren't. A
 * family of hand-typed people has no surname to go by, so it's titled by
 * its first person.
 */
export function groupAttendance(
  families: AttendanceFamily[]
): AttendanceFamilyGroup[] {
  return families
    .map((family) => {
      const people: AttendancePerson[] = [
        ...family.parents,
        ...family.children,
      ].map((member) => ({
        ...member,
        family_id: family.family_id,
        status: statusOf(member),
      }))
      const onList = people.filter((person) => person.status !== "not_added")
      const notAdded = people.filter((person) => person.status === "not_added")
      const first =
        people.find((person) => person.main_applicant) ??
        people.find((person) => person.attendee_type === "parents") ??
        people[0]
      const byHand = onList.length > 0 && onList.every((p) => !p.attendee_id)
      const others = onList.length - 1
      const surname = first?.last_name?.trim()

      const title = byHand
        ? others > 0
          ? `${first.first_name} and ${others} ${others === 1 ? "other" : "others"}`
          : first.first_name
        : surname
          ? `${surname} family`
          : fullName(first, "Family")

      const registrar = onList.find((p) => p.registered_by)?.registered_by
      return {
        family_id: family.family_id,
        title,
        addedBy: registrar ? fullName(registrar) : null,
        onList,
        notAdded,
      }
    })
    .filter((group) => group.onList.length > 0 || group.notAdded.length > 0)
}

export function countAttendance(groups: AttendanceFamilyGroup[]) {
  const people = groups.flatMap((group) => group.onList)
  return {
    registered: people.length,
    present: people.filter((person) => person.status === "present").length,
    notYet: people.filter((person) => person.status === "pending").length,
  }
}

/** The record list's people grouped by family, parents first. */
export function groupRecordList(list: RecordList): RecordListFamily[] {
  const groups = new Map<string, RecordListFamily>()
  for (const entry of [...list.parents, ...list.children]) {
    const familyId = entry.family_id ?? entry.id
    const group = groups.get(familyId)
    if (group) group.members.push(entry)
    else groups.set(familyId, { family_id: familyId, members: [entry] })
  }
  return [...groups.values()]
}

/** An ISO time on the event's day, from "HH:mm" typed in a time input. */
export function timeOnDay(dateKey: string, time: string) {
  const [year, month, day] = dateKey.split("-").map(Number)
  const [hour, minute] = time.split(":").map(Number)
  return new Date(year, month - 1, day, hour, minute).toISOString()
}

/** "HH:mm" for a time input, from an ISO time. */
export const toTimeInput = (iso: string | null) =>
  iso ? format(parseISO(iso), "HH:mm") : ""
