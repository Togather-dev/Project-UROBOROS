import type { Database } from "@/types/database"

export type UserRole = Database["public"]["Enums"]["user_roles"]

export const ROLES = {
  admin: "admin",
  coordinator: "coordinator",
  volunteer: "volunteer",
  parishioner: "parishioner",
} as const satisfies Record<UserRole, UserRole>

/** Every role, in the order filters and pickers list them. */
export const USER_ROLES: UserRole[] = [
  "parishioner",
  "volunteer",
  "coordinator",
  "admin",
]

export const ROLE_LABELS: Record<UserRole, string> = {
  parishioner: "Parishioner",
  volunteer: "Volunteer",
  coordinator: "Coordinator",
  admin: "Admin",
}

export function isUserRole(value: unknown): value is UserRole {
  return USER_ROLES.includes(value as UserRole)
}
