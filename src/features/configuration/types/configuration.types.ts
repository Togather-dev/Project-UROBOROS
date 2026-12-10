import type { UserRole } from "@/constants/roles"
import type { getCategories } from "@/features/configuration/services/categories.service"
import type {
  getPermissionAuditLogs,
  getRolePermissions,
} from "@/features/configuration/services/role-permissions.service"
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
