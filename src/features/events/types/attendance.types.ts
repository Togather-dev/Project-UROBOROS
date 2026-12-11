// `get_event_attendance` and `get_record_list_by_family` return one jsonb
// value, so their shapes are typed by hand here (as v2's attendance.types.ts).

export type AttendeeType = "parents" | "children"

export type RegisteredBy = {
  id: string
  first_name: string
  last_name: string
  full_name: string
}

export type AttendanceMember = {
  /** The attendance row; null means a household member not on the list yet. */
  id: string | null
  is_me?: boolean | null
  /** true = present, false = absent, null = not marked yet. */
  attended: boolean | null
  time_out: string | null
  first_name: string
  last_name: string
  /** Null for people typed in by hand: they have no parents/children row. */
  attendee_id: string | null
  attended_time: string | null
  attendee_type: AttendeeType
  registered_at: string | null
  registered_by: RegisteredBy | null
  main_applicant: boolean
  mobile_number?: string | null
}

export type AttendanceFamily = {
  family_id: string
  parents: AttendanceMember[]
  children: AttendanceMember[]
}

export type AttendanceStatus = "present" | "absent" | "pending" | "not_added"

/** A person on the list, with the attendance row id they're edited by. */
export type AttendancePerson = AttendanceMember & {
  family_id: string
  status: AttendanceStatus
}

export type AttendanceFamilyGroup = {
  family_id: string
  /** "Rossi family", or who added a hand-typed group. */
  title: string
  addedBy: string | null
  onList: AttendancePerson[]
  notAdded: AttendancePerson[]
}

/** Someone in the parish records who isn't on this event's list yet. */
export type RecordListEntry = {
  id: string
  first_name: string
  last_name: string
  family_id: string | null
  mobile_number: string | null
  attendee_type: AttendeeType
}

export type RecordList = {
  parents: RecordListEntry[]
  children: RecordListEntry[]
}

export type RecordListFamily = {
  family_id: string
  members: RecordListEntry[]
}
