import type { UserRole } from "@/constants/roles"
import { supabase } from "@/lib/supabase"

// The permission tables have RLS with no policies, so every read and write goes
// through these RPCs. The database checks `configuration.manage_permissions`,
// the data scope and protected permissions; the UI only mirrors them.

export const AUDIT_PAGE_SIZE = 20

/** Every permission with its enabled state for one role. */
export async function getRolePermissions(role: UserRole) {
  const { data, error } = await supabase.rpc("get_role_permissions", {
    p_role: role,
  })
  if (error) throw error
  return data
}

/**
 * Applies one role's changed cells in one transaction. Unchanged values are
 * skipped and each real change is written to the audit log. Resolves to how
 * many permissions actually changed.
 */
export async function updateRolePermissions({
  role,
  changes,
}: {
  role: UserRole
  /** `{ [permissionKey]: enabled }`, changed cells only. */
  changes: Record<string, boolean>
}) {
  const { data, error } = await supabase.rpc("update_role_permissions", {
    p_role: role,
    p_changes: changes,
  })
  if (error) throw error
  return data
}

/** One zero-based page of the change history, newest first. */
export async function getPermissionAuditLogs(page: number) {
  const { data, error } = await supabase.rpc("get_permission_audit_logs", {
    p_limit: AUDIT_PAGE_SIZE,
    p_offset: page * AUDIT_PAGE_SIZE,
  })
  if (error) throw error
  return data
}
