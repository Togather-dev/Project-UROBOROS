import type { UserRole } from "@/constants/roles"
import type { getCategories } from "@/features/configuration/services/categories.service"
import type {
  getPermissionAuditLogs,
  getRolePermissions,
} from "@/features/configuration/services/role-permissions.service"
import type {
  getUserPermissionAuditLogs,
  getUserPermissions,
} from "@/features/configuration/services/user-permissions.service"
import type { Tables } from "@/types/database"

export type ConfigurationTab =
  "permissions" | "users" | "families" | "categories"

/** One permission's row for one role. */
export type RolePermission = Awaited<
  ReturnType<typeof getRolePermissions>
>[number]

/** One entry of the permission change history. */
export type PermissionAuditLog = Awaited<
  ReturnType<typeof getPermissionAuditLogs>
>[number]

/** Pending edits per role: only the cells that differ from the server. */
export type PermissionDraft = Partial<Record<UserRole, Record<string, boolean>>>

type UserPermissionRow = Awaited<ReturnType<typeof getUserPermissions>>[number]

/**
 * One permission for one person, from `get_user_permissions`. The generator
 * types every column as non-null, but `override_value` is `null` when the
 * person follows their role.
 */
export type UserPermission = Omit<UserPermissionRow, "override_value"> & {
  override_value: boolean | null
}

type UserPermissionAuditRow = Awaited<
  ReturnType<typeof getUserPermissionAuditLogs>
>[number]

/**
 * One entry of a person's permission history. The settings are `null` for
 * "follows the role", and the people columns are `null` once that user is
 * deleted, which the generated types don't say.
 */
export type UserPermissionAuditLog = Omit<
  UserPermissionAuditRow,
  "old_setting" | "new_setting" | "changed_by" | "target_user_id"
> & {
  old_setting: boolean | null
  new_setting: boolean | null
  changed_by: string | null
  target_user_id: string | null
}

/**
 * Pending personal edits: `{ [permissionKey]: true | false | null }` for keys
 * that differ from the server only. `null` means "follow the role".
 */
export type UserPermissionDraft = Record<string, boolean | null>

/**
 * One row of `get_user_directory`. The RPC returns Json, so the columns are
 * picked off the generated `users` row. Keep in step with the RPC's select.
 */
export type DirectoryUser = Pick<
  Tables<"users">,
  | "id"
  | "first_name"
  | "last_name"
  | "profile_picture_url"
  | "role"
  | "consent_status"
>

export type UsersPage = {
  users: DirectoryUser[]
  total: number
}

export type FamilyMemberType = "Parent" | "Child"

/** Hand-written: `get_family_members` returns Json. */
export type FamilyMember = {
  id: string
  type: FamilyMemberType
  first_name: string | null
  last_name: string | null
  /** Parents only. */
  mobile_number: string | null
  /** Parents with an app account. */
  profile_picture_url: string | null
  matching_name_count: number
  is_possible_duplicate: boolean
}

export type FamilyGroup = {
  family_id: string
  member_count: number
  has_duplicates: boolean
  members: FamilyMember[]
}

export type FamilyDirectoryPage = {
  /** 1-based. */
  page: number
  page_size: number
  total_pages: number
  has_next_page: boolean
  total_families: number
  data: FamilyGroup[]
}

export type Category = Awaited<ReturnType<typeof getCategories>>[number]
