import type { UserRole } from "@/constants/roles"

export const configurationKeys = {
  all: ["configuration"] as const,
  rolePermissions: (role: UserRole) =>
    [...configurationKeys.all, "role-permissions", role] as const,
  allRolePermissions: () =>
    [...configurationKeys.all, "role-permissions"] as const,
  audit: () => [...configurationKeys.all, "audit"] as const,
  allUserPermissions: () =>
    [...configurationKeys.all, "user-permissions"] as const,
  userPermissions: (userId: string) =>
    [...configurationKeys.allUserPermissions(), userId, "settings"] as const,
  userPermissionAudit: (userId: string) =>
    [...configurationKeys.allUserPermissions(), userId, "audit"] as const,
  users: () => [...configurationKeys.all, "users"] as const,
  // Under `users` so a role change refreshes it too.
  directoryUser: (userId: string) =>
    [...configurationKeys.users(), "one", userId] as const,
  userPage: (role: UserRole, page: number, search: string) =>
    [...configurationKeys.users(), role, page, search] as const,
  families: (search: string) =>
    [...configurationKeys.all, "families", search] as const,
  categories: () => [...configurationKeys.all, "categories"] as const,
}
