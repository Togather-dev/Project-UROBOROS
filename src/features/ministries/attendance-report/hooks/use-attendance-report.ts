import { useQuery } from "@tanstack/react-query"

import { getMinistryAttendanceReport } from "@/features/ministries/attendance-report/services/attendance-report.service"
import { ministryKeys } from "@/features/ministries/hooks/ministries-keys"
import { PermissionDeniedError } from "@/lib/errors"

export function useAttendanceReport(ministryId: string, year: number) {
  return useQuery({
    queryKey: [...ministryKeys.all, "attendance-report", ministryId, year],
    queryFn: () => getMinistryAttendanceReport(ministryId, year),
    // A refusal won't change on a retry.
    retry: (count, error) =>
      !(error instanceof PermissionDeniedError) && count < 2,
    // Keep last year's report on screen while the next one loads.
    placeholderData: (previous) => previous,
  })
}
