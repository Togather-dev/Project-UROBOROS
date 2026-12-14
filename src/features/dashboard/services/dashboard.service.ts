import type { DashboardSummary } from "@/features/dashboard/types/dashboard.types"
import { PermissionDeniedError } from "@/lib/errors"
import { supabase } from "@/lib/supabase"

/**
 * Everything the dashboard shows, in one call. The RPC checks the
 * `dashboard.view` key and raises 42501 for anyone without it.
 */
export async function getDashboardSummary() {
  const { data, error } = await supabase.rpc("get_dashboard_summary")

  if (error?.code === "42501") {
    throw new PermissionDeniedError(
      "You don't have permission to view the dashboard."
    )
  }
  if (error) throw error

  return data as unknown as DashboardSummary
}
