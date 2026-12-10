import { useQuery } from "@tanstack/react-query"

import { useAuth } from "@/features/auth/hooks/use-auth"
import type { PermissionKey } from "@/features/permissions/constants"
import { getMyPermissions } from "@/features/permissions/services/permissions.service"

export const permissionKeys = {
  all: ["permissions"] as const,
  mine: (userId: string | undefined) =>
    [...permissionKeys.all, "mine", userId] as const,
}

/**
 * The signed-in user's permission keys as a Set. Refetched when the window
 * regains focus so a change an admin makes elsewhere shows up promptly.
 */
export function useMyPermissions() {
  const { user } = useAuth()
  const userId = user?.id

  return useQuery({
    queryKey: permissionKeys.mine(userId),
    queryFn: getMyPermissions,
    enabled: Boolean(userId),
    select: (keys) => new Set(keys),
    refetchOnWindowFocus: true,
  })
}

/** Fails closed: false while loading or on error. */
export function useHasPermission(key: PermissionKey) {
  const { data } = useMyPermissions()
  return data?.has(key) ?? false
}

/** True when the user holds at least one of `keys`. Fails closed. */
export function useCanAny(keys: readonly PermissionKey[]) {
  const { data } = useMyPermissions()
  return keys.some((key) => data?.has(key) ?? false)
}

/** Returns a checker bound to the current permission set, for many keys at once. */
export function usePermissionChecker() {
  const { data, isLoading } = useMyPermissions()
  return {
    isLoading,
    can: (key: PermissionKey) => data?.has(key) ?? false,
  }
}
