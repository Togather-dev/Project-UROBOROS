import { useQuery } from "@tanstack/react-query"

import { useAuth } from "@/features/auth/hooks/use-auth"
import { ministryKeys } from "@/features/ministries/hooks/ministries-keys"
import {
  getCoordinatedMinistries,
  getMyGroupPermissions,
} from "@/features/ministries/services/ministries.service"
import { NO_GROUP_PERMISSIONS } from "@/features/ministries/utils/ministry.utils"
import { PERMISSIONS } from "@/features/permissions/constants"
import {
  useHasPermission,
  useMyPermissions,
} from "@/features/permissions/hooks/use-permissions"

/**
 * "Create and manage ministries": create, edit and delete ministries, choose
 * their coordinators, and run every ministry's groups. Mirrors
 * `private.can_administer_ministry`.
 */
export function useCanAdministerMinistries() {
  return useHasPermission(PERMISSIONS.manageMinistries)
}

/** The ministries the signed-in user coordinates (shared cache with the list). */
export function useCoordinatedMinistries(enabled = true) {
  const { user } = useAuth()
  const userId = user?.id

  return useQuery({
    queryKey: ministryKeys.coordinated(userId),
    queryFn: () => getCoordinatedMinistries(userId!),
    enabled: Boolean(userId) && enabled,
  })
}

/**
 * Whether the signed-in user runs this ministry's groups: set member
 * permissions, remove anyone, create and edit groups. True for holders of
 * `ministries.manage` and the ministry's coordinators; mirrors
 * `private.can_manage_ministry`. Fails closed while loading.
 */
export function useCanManageMinistry(ministryId: string | undefined) {
  const { data: permissions } = useMyPermissions()
  const holdsKey = permissions?.has(PERMISSIONS.manageMinistries) ?? false
  const { data: coordinated } = useCoordinatedMinistries(
    Boolean(permissions) && !holdsKey && Boolean(ministryId)
  )

  if (holdsKey) return true
  if (!ministryId) return false
  return (coordinated ?? []).some((row) => row.ministry?.id === ministryId)
}

/** The signed-in user's permissions in every group of a ministry they can see. */
export function useMyGroupPermissions(ministryId: string | undefined) {
  const { user } = useAuth()
  const userId = user?.id

  return useQuery({
    queryKey: ministryKeys.myGroupPermissions(ministryId ?? "", userId),
    queryFn: () => getMyGroupPermissions(ministryId!),
    enabled: Boolean(ministryId && userId),
  })
}

/**
 * The signed-in user's five permissions in one group. Every switch reads false
 * while loading, so actions never flash for people who can't use them.
 */
export function useGroupPermissions(
  ministryId: string | undefined,
  groupId: string | undefined
) {
  const { data } = useMyGroupPermissions(ministryId)
  return data?.find((row) => row.group_id === groupId) ?? NO_GROUP_PERMISSIONS
}
