/**
 * `get_ministry_attendance_report` returns one jsonb value, which the generated
 * types leave as `Json`, so its shape is declared here (as in the mobile app).
 */
export type ReportEvent = {
  id: string
  name: string
  /** "yyyy-MM-dd" */
  date: string
  time: string | null
}

/**
 * `member`: in one of the ministry's groups. `guardian` and `child`: a
 * household's other people. `registered`: an account holder outside any
 * member's household. `manual`: a typed name from "Add Record Manually".
 */
export type ReportPersonRole =
  "member" | "guardian" | "child" | "registered" | "manual"

export type ReportPerson = {
  id: string
  name: string
  role: ReportPersonRole
  /** Ids of the report's events this person was marked present at. */
  present_event_ids: string[]
}

/** A household, or the people entered together on a manual record. */
export type ReportGroup = {
  id: string
  people: ReportPerson[]
}

export type MinistryAttendanceReport = {
  ministry: { id: string; name: string } | null
  year: number
  group_count: number
  /** Events that have already started, oldest first. */
  events: ReportEvent[]
  /** Unique group members, alphabetical. */
  members: { user_id: string; name: string; present_event_ids: string[] }[]
  /** Each member's household: its members, plus any relative who came. */
  families: ReportGroup[]
  /** Everyone else who came: registered non-members and manual records. */
  other_attendees: ReportGroup[]
}

/** One person's standing across the report's events. */
export type PersonAttendance = {
  id: string
  name: string
  role: ReportPersonRole
  attended: number
  total: number
  statuses: { event: ReportEvent; present: boolean }[]
}

export type GroupAttendance = {
  id: string
  people: PersonAttendance[]
}
