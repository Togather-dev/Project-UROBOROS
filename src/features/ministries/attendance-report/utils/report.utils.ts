import { format, parseISO } from "date-fns"

import type {
  GroupAttendance,
  MinistryAttendanceReport,
  ReportEvent,
  ReportGroup,
  ReportPersonRole,
} from "@/features/ministries/attendance-report/types/report.types"

export const REPORT_ROLE_LABELS: Record<ReportPersonRole, string> = {
  member: "Member",
  guardian: "Guardian",
  child: "Child",
  registered: "Registered",
  manual: "Manual",
}

/** How far back the year picker goes, the same as the events screens. */
const YEARS_BACK = 5

function toGroupAttendance(
  group: ReportGroup,
  events: ReportEvent[]
): GroupAttendance {
  return {
    id: group.id,
    people: group.people.map((person) => {
      const present = new Set(person.present_event_ids)
      const statuses = events.map((event) => ({
        event,
        present: present.has(event.id),
      }))

      return {
        id: person.id,
        name: person.name,
        role: person.role,
        attended: statuses.filter((status) => status.present).length,
        total: events.length,
        statuses,
      }
    }),
  }
}

/** Everyone's present/absent status for every event, in the report's groups. */
export function buildReportGroups({
  events,
  families,
  other_attendees,
}: MinistryAttendanceReport) {
  return {
    families: families.map((group) => toGroupAttendance(group, events)),
    others: other_attendees.map((group) => toGroupAttendance(group, events)),
  }
}

/**
 * Keeps a whole group when anyone in it matches, so a match (a child
 * especially) is seen alongside the rest of their household.
 */
export function filterGroups(groups: GroupAttendance[], search: string) {
  const query = search.trim().toLowerCase()
  if (!query) return groups
  return groups.filter((group) =>
    group.people.some((person) => person.name.toLowerCase().includes(query))
  )
}

/** "2026-01-10" → "Jan 10". */
export function formatEventDate(date: string) {
  return format(parseISO(date), "MMM d")
}

/** The current year first, back five years. */
export function getReportYears() {
  const current = new Date().getFullYear()
  return Array.from({ length: YEARS_BACK + 1 }, (_, i) => current - i)
}
