import type { UserRole } from "@/constants/roles"
import type {
  PermissionDraft,
  RolePermission,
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

export type PermissionModule = {
  module: string
  permissions: RolePermission[]
}

/** Groups rows by module, keeping the RPC's module order. */
export function groupByModule(rows: RolePermission[]): PermissionModule[] {
  const modules = new Map<string, RolePermission[]>()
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
