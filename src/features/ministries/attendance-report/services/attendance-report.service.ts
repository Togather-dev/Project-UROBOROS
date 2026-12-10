import type { MinistryAttendanceReport } from "@/features/ministries/attendance-report/types/report.types"
import { PermissionDeniedError } from "@/lib/errors"
import { supabase } from "@/lib/supabase"

/**
 * Every unique group member of a ministry, the relatives who came, and
 * everyone else who came, against each of its events that has already started
 * in `year`. One jsonb value, so PostgREST's row cap can't truncate it.
 *
 * The RPC checks `private.can_manage_ministry` and the
 * `events.export_attendance` key, and raises 42501 for anyone else.
 */
export async function getMinistryAttendanceReport(
  ministryId: string,
  year: number
) {
  const { data, error } = await supabase.rpc("get_ministry_attendance_report", {
    p_ministry_id: ministryId,
    p_year: year,
  })

  if (error?.code === "42501") {
    throw new PermissionDeniedError(
      "You don't have permission to view this report."
    )
  }
  if (error) throw error

  return data as unknown as MinistryAttendanceReport
}
