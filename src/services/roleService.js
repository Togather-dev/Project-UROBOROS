import { supabase } from "@/services/supabaseClient";

// Role permissions live behind RLS with no policies, so every read and write
// goes through these RPCs. The database enforces the admin and
// `configuration.*` permission checks, data-scope isolation, protected
// permissions and the last-admin rule; the UI only mirrors them.

/**
 * Lists every permission with its enabled state for one role, in the
 * caller's data scope.
 * @param {string} role - A `user_roles` enum value.
 * @returns {Promise<Array<{permission_key: string, module: string, name: string, description: string|null, is_enabled: boolean, is_configurable: boolean}>>}
 */
const getRolePermissions = async (role) => {
  const { data, error } = await supabase.rpc("get_role_permissions", {
    p_role: role,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
};

/**
 * Applies a batch of permission changes to one role. Unchanged values are
 * skipped by the database, and each real change is written to the audit log.
 * @param {{role: string, changes: Record<string, boolean>}} params
 * @returns {Promise<number>} How many permissions actually changed.
 */
const updateRolePermissions = async ({ role, changes }) => {
  const { data, error } = await supabase.rpc("update_role_permissions", {
    p_role: role,
    p_changes: changes,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? 0;
};

/**
 * Pages through the permission change history, newest first. One extra row
 * is requested to tell whether another page exists.
 * @param {{page: number, pageSize: number}} params - `page` is zero-based.
 * @returns {Promise<{items: Array<object>, hasMore: boolean}>}
 */
const getPermissionAuditLogs = async ({ page = 0, pageSize = 20 }) => {
  const { data, error } = await supabase.rpc("get_permission_audit_logs", {
    p_limit: pageSize + 1,
    p_offset: page * pageSize,
  });

  if (error) {
    throw new Error(error.message);
  }

  const rows = data ?? [];

  return {
    items: rows.slice(0, pageSize),
    hasMore: rows.length > pageSize,
  };
};

/**
 * Lists the permission keys enabled for the signed-in user.
 * @returns {Promise<string[]>}
 */
const getMyPermissions = async () => {
  const { data, error } = await supabase.rpc("get_my_permissions");

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
};

/**
 * Changes a user's role. The database keeps `profiles.role` in step and
 * refuses to demote the last administrator.
 * @param {{userId: string, role: string}} params
 * @returns {Promise<boolean>} False when the user already had that role.
 */
const updateUserRole = async ({ userId, role }) => {
  const { data, error } = await supabase.rpc("update_user_role", {
    p_user_id: userId,
    p_new_role: role,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data === true;
};

/** Rows per page. Must match the page size hard-coded in `get_user_directory`. */
const USER_DIRECTORY_PAGE_SIZE = 20;

/**
 * One page of the user directory for one role, alphabetical by name. The RPC
 * checks `configuration.manage_roles` and the data scope, so anyone allowed to
 * change roles can list users even though `users` RLS is admin-only. Same RPC
 * as the mobile app's Users screen.
 * @param {{role: string, page: number, search?: string}} params - `page` is zero-based.
 * @returns {Promise<{users: Array<{id: string, first_name: string, last_name: string, profile_picture_url: string|null, role: string, consent_status: string|null}>, total: number}>}
 */
const getUserDirectory = async ({ role, page = 0, search }) => {
  const term = search?.trim();
  const { data, error } = await supabase.rpc("get_user_directory", {
    p_role: role,
    p_page: page,
    ...(term ? { p_search: term } : {}),
  });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? { users: [], total: 0 };
};

export {
  getRolePermissions,
  updateRolePermissions,
  getPermissionAuditLogs,
  getMyPermissions,
  updateUserRole,
  getUserDirectory,
  USER_DIRECTORY_PAGE_SIZE,
};
