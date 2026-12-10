import { useMemo } from "react"

import { useAuth } from "@/features/auth/hooks/use-auth"
import type { FormsAccess } from "@/features/ministries/forms/types/form.types"
import {
  useCanManageMinistry,
  useCoordinatedMinistries,
  useMyGroupPermissions,
} from "@/features/ministries/hooks/use-ministry-access"
import { useMyPermissions } from "@/features/permissions/hooks/use-permissions"

/**
 * What the signed-in user may do with a ministry's forms. Managers (the
 * ministry's coordinators and holders of `ministries.manage`) handle every
 * form; members with "Manage forms" handle forms shared with their groups.
 */
export function useFormsAccess(ministryId: string | undefined): FormsAccess {
  const { user } = useAuth()
  const isMinistryManager = useCanManageMinistry(ministryId)
  const { data, isLoading } = useMyGroupPermissions(ministryId)
  // Shared caches; only read here so pages can wait before saying "no access".
  const permissions = useMyPermissions()
  const coordinated = useCoordinatedMinistries()

  const manageFormsGroupIds = useMemo(
    () =>
      new Set(
        (data ?? []).flatMap((row) =>
          row.manage_forms && row.group_id ? [row.group_id] : []
        )
      ),
    [data]
  )

  return {
    isMinistryManager,
    manageFormsGroupIds,
    userId: user?.id,
    canCreate: isMinistryManager || manageFormsGroupIds.size > 0,
    isLoading: isLoading || permissions.isLoading || coordinated.isLoading,
  }
}
