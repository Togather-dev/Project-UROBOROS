import { useQuery } from "@tanstack/react-query"

import { getUsers } from "@/features/requests/services/getUsers"
import type { UserRole } from "@/features/requests/types/users.types"

export const usersQueryKey = (role: UserRole) =>
  ["requests", "users", role] as const

export function useUsers(role: UserRole) {
  return useQuery({
    queryKey: usersQueryKey(role),
    queryFn: () => getUsers(role),
  })
}
