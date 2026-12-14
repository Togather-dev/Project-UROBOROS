import { AUDIT_PAGE_SIZE } from "@/features/configuration/services/role-permissions.service"
import type { DirectoryUser } from "@/features/configuration/types/configuration.types"
import { supabase } from "@/lib/supabase"

// One person's permissions: settings made just for them on top of their role.
// The RPCs need `configuration.manage_permissions` (any role) and stay inside
// the caller's data scope; `manage_roles` isn't required. A save that would
// leave nobody able to configure permissions is refused.

/**
 * One person's permissions: the role default, their personal setting (`null`
 * = follows the role) and the effective result, per key.
 */
export async function getUserPermissions(userId: string) {
  const { data, error } = await supabase.rpc("get_user_permissions", {
    p_user_id: userId,
  })
  if (error) throw error
  return data
}

/**
 * Applies one person's batch in one transaction. The database validates every
 * entry first, records each real change and alerts the person when their
 * access changes. Resolves to how many settings actually changed.
 */
export async function setUserPermissions({
  userId,
  changes,
}: {
  userId: string
  /** `{ [permissionKey]: true | false | null (follow the role) }`, changed keys only. */
  changes: Record<string, boolean | null>
}) {
  const { data, error } = await supabase.rpc("set_user_permissions", {
    p_user_id: userId,
    p_changes: changes,
  })
  if (error) throw error
  return data
}

/** One zero-based page of one person's personal-permission history, newest first. */
export async function getUserPermissionAuditLogs({
  userId,
  page,
}: {
  userId: string
  page: number
}) {
  const { data, error } = await supabase.rpc("get_user_permission_audit_logs", {
    p_user_id: userId,
    p_limit: AUDIT_PAGE_SIZE,
    p_offset: page * AUDIT_PAGE_SIZE,
  })
  if (error) throw error
  return data
}

/**
 * Who a user page is about, when it's opened directly rather than from the
 * Users list. `users` RLS lets admins (and the person themselves) read it;
 * anyone else gets `null`.
 */
export async function getDirectoryUser(
  userId: string
): Promise<DirectoryUser | null> {
  const { data, error } = await supabase
    .from("users")
    .select(
      "id, first_name, last_name, profile_picture_url, role, consent_status"
    )
    .eq("id", userId)
    .maybeSingle()
  if (error) throw error
  return data
}
