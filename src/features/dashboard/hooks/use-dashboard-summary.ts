import { useQuery } from "@tanstack/react-query"

import { useAuth } from "@/features/auth/hooks/use-auth"
import { dashboardKeys } from "@/features/dashboard/hooks/dashboard-keys"
import { getDashboardSummary } from "@/features/dashboard/services/dashboard.service"
import { PermissionDeniedError } from "@/lib/errors"

/**
 * The dashboard's figures. The last copy shows at once on a return visit and
 * is refreshed behind it after 30 seconds, so a reply sent from the inbox or a
 * registration taken at an event shows up when the leader comes back, without
 * polling.
 */
export function useDashboardSummary(enabled: boolean) {
  const { user } = useAuth()

  return useQuery({
    queryKey: dashboardKeys.summary(user?.id),
    queryFn: getDashboardSummary,
    enabled: enabled && Boolean(user?.id),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    // A refusal won't change on a retry.
    retry: (count, error) =>
      !(error instanceof PermissionDeniedError) && count < 2,
  })
}
