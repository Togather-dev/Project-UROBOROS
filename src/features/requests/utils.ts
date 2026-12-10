import type { User, UserRole } from "@/features/requests/types/users.types"

export const roleOptions: { label: string; value: UserRole }[] = [
  { label: "Parishioners", value: "parishioner" },
  { label: "Volunteers", value: "volunteer" },
  { label: "Coordinators", value: "coordinator" },
  { label: "Admins", value: "admin" },
]

export function isUserRole(value: string | null): value is UserRole {
  return roleOptions.some((option) => option.value === value)
}

export function getUserName(user: User) {
  return [user.first_name, user.last_name].filter(Boolean).join(" ") || "Unnamed user"
}