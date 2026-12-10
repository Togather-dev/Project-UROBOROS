import type { UserRole } from "@/constants/roles"
import type { UsersPage } from "@/features/configuration/types/configuration.types"
import { supabase } from "@/lib/supabase"

/** Must match the page size hard-coded in `get_user_directory`. */
export const USERS_PAGE_SIZE = 20

/**
 * One zero-based page of users with `role`, alphabetical. Goes through
 * `get_user_directory`, which checks `configuration.manage_roles` (or
 * `manage_permissions`) and the data scope, so non-admins granted a key can
 * use it while `users` RLS stays admin-only. The RPC returns one JSON
 * envelope, so the result is cast here at the boundary.
 */
export async function getUserDirectory({
  role,
  page,
  search,
}: {
  role: UserRole
  page: number
  search?: string
}) {
  const term = search?.trim()
  const { data, error } = await supabase.rpc("get_user_directory", {
    p_role: role,
    p_page: page,
    ...(term ? { p_search: term } : {}),
  })
  if (error) throw error
  return data as unknown as UsersPage
}

/**
 * Changes a role through `update_user_role`; direct updates are revoked. The
 * database refuses to demote the last admin. Resolves to `false` when the
 * user already had that role.
 */
export async function updateUserRole({
  userId,
  role,
}: {
  userId: string
  role: UserRole
}) {
  const { data, error } = await supabase.rpc("update_user_role", {
    p_user_id: userId,
    p_new_role: role,
  })
  if (error) throw error
  return data
}
