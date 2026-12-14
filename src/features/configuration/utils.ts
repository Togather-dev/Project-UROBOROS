import type { UserRole } from "@/constants/roles"
import type {
  PermissionDraft,
  RolePermission,
  UserPermission,
  UserPermissionDraft,
} from "@/features/configuration/types/configuration.types"
import { PERMISSIONS } from "@/features/permissions/constants"

/**
 * Read-only cells: anything the table marks `is_configurable: false`, plus
 * `manage_permissions`, which the database refuses to change so nobody can
 * lock every admin out of this screen.
 */
export function isPermissionLocked(
  permission: Pick<RolePermission, "permission_key" | "is_configurable">
) {
  return (
    !permission.is_configurable ||
    permission.permission_key === PERMISSIONS.managePermissions
  )
}

/** "group_announcements" -> "Group Announcements". */
export function moduleLabel(module: string) {
  return module
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

export function countDraftChanges(draft: PermissionDraft) {
  return Object.values(draft).reduce(
    (total, changes) => total + Object.keys(changes ?? {}).length,
    0
  )
}

/**
 * Records one checkbox flip. Flipping back to the server value removes the
 * entry, so the draft only holds real differences.
 */
export function applyToggle(
  draft: PermissionDraft,
  role: UserRole,
  permissionKey: string,
  serverValue: boolean,
  value: boolean
): PermissionDraft {
  const roleChanges = { ...draft[role] }
  if (value === serverValue) delete roleChanges[permissionKey]
  else roleChanges[permissionKey] = value

  const next = { ...draft }
  if (Object.keys(roleChanges).length === 0) delete next[role]
  else next[role] = roleChanges
  return next
}

/**
 * Display order within a module. The RPC sorts by key, which reads oddly;
 * unlisted keys follow in the RPC's order.
 */
const PERMISSION_ORDER: readonly string[] = [
  PERMISSIONS.viewFamilies,
  PERMISSIONS.manageFeedback,
  PERMISSIONS.manageRoles,
  PERMISSIONS.managePermissions,
  PERMISSIONS.createAnnouncements,
  PERMISSIONS.moderateComments,
  PERMISSIONS.deleteAnnouncements,
  PERMISSIONS.updateAnnouncements,
  PERMISSIONS.manageMinistries,
]

function permissionRank(key: string) {
  const index = PERMISSION_ORDER.indexOf(key)
  return index === -1 ? PERMISSION_ORDER.length : index
}

type ModuleRow = { module: string; permission_key: string }

export type PermissionModule<T extends ModuleRow = RolePermission> = {
  module: string
  permissions: T[]
}

/** Groups rows by module, keeping the RPC's module order. */
export function groupByModule<T extends ModuleRow>(
  rows: T[]
): PermissionModule<T>[] {
  const modules = new Map<string, T[]>()
  rows.forEach((row) => {
    const list = modules.get(row.module) ?? []
    list.push(row)
    modules.set(row.module, list)
  })

  return [...modules.entries()].map(([module, permissions]) => ({
    module,
    permissions: permissions
      .map((permission, index) => ({ permission, index }))
      .sort(
        (a, b) =>
          permissionRank(a.permission.permission_key) -
            permissionRank(b.permission.permission_key) || a.index - b.index
      )
      .map(({ permission }) => permission),
  }))
}

/** How many permissions a role has on, counting unsaved edits. */
export function enabledCount(
  modules: PermissionModule[],
  role: UserRole,
  valueFor: (role: UserRole, key: string) => boolean
) {
  return modules
    .flatMap((module) => module.permissions)
    .filter((permission) => valueFor(role, permission.permission_key)).length
}

// ---------------------------------------------------------------------------
// Personal permissions (v2's `configuration/utils.ts`)
//
// The editor shows one switch per key: what the person ends up with. A setting
// "just for them" exists only where it differs from the role, and Reset puts
// the key back on the role. The draft holds `{ key: true | false | null }` for
// keys whose pending override differs from the server; `null` = follow the role.
// ---------------------------------------------------------------------------

type OverrideRow = Pick<UserPermission, "permission_key" | "override_value">

/** The override a key will have after saving: the draft's if it has one, else the server's. */
export function pendingOverride(
  permission: OverrideRow,
  draft: UserPermissionDraft
): boolean | null {
  return permission.permission_key in draft
    ? draft[permission.permission_key]
    : permission.override_value
}

/** Stores `value` as the pending override, dropping the entry when it matches the server. */
function withOverride(
  draft: UserPermissionDraft,
  permission: OverrideRow,
  value: boolean | null
): UserPermissionDraft {
  const next = { ...draft }
  if (value === permission.override_value)
    delete next[permission.permission_key]
  else next[permission.permission_key] = value
  return next
}

/**
 * Records flipping a person's switch to `value`. A saved setting that already
 * says `value` is kept; otherwise matching the role means following the role
 * again, and anything else becomes a personal setting.
 */
export function applySwitchChange(
  draft: UserPermissionDraft,
  permission: OverrideRow & Pick<UserPermission, "role_value">,
  value: boolean
): UserPermissionDraft {
  if (permission.override_value === value) {
    return withOverride(draft, permission, value)
  }
  return withOverride(
    draft,
    permission,
    value === permission.role_value ? null : value
  )
}

/** Puts one key back on the role default. */
export function applyReset(
  draft: UserPermissionDraft,
  permission: OverrideRow
): UserPermissionDraft {
  return withOverride(draft, permission, null)
}

/** The draft that puts every key back on the role. */
export function resetAllDraft(rows: UserPermission[]): UserPermissionDraft {
  const draft: UserPermissionDraft = {}
  rows.forEach((row) => {
    if (row.is_user_overridable && row.override_value !== null) {
      draft[row.permission_key] = null
    }
  })
  return draft
}

/** The person's personal setting once the draft is saved; locked keys have none. */
export function personalSetting(
  permission: UserPermission,
  draft: UserPermissionDraft
) {
  return permission.is_user_overridable
    ? pendingOverride(permission, draft)
    : null
}

/** What the person ends up with once the draft is saved. */
export function effectiveValue(
  permission: UserPermission,
  draft: UserPermissionDraft
) {
  // Locked keys can't be overridden; the server's answer stands.
  if (!permission.is_user_overridable) return permission.is_enabled
  return pendingOverride(permission, draft) ?? permission.role_value
}

/** How many personal settings a person holds once the draft is saved. */
export function countPersonalSettings(
  rows: UserPermission[],
  draft: UserPermissionDraft = {}
) {
  return rows.filter((row) => personalSetting(row, draft) !== null).length
}
