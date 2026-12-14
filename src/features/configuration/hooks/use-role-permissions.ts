import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { ROLE_LABELS, type UserRole } from "@/constants/roles"
import { configurationKeys } from "@/features/configuration/hooks/configuration-keys"
import {
  AUDIT_PAGE_SIZE,
  getPermissionAuditLogs,
  updateRolePermissions,
} from "@/features/configuration/services/role-permissions.service"
import type { PermissionDraft } from "@/features/configuration/types/configuration.types"
import { permissionKeys } from "@/features/permissions/hooks/use-permissions"
import { getErrorMessage } from "@/lib/errors"
import { getNextPageParam } from "@/lib/pagination"

export function usePermissionAuditLogs(enabled: boolean) {
  return useInfiniteQuery({
    queryKey: configurationKeys.audit(),
    queryFn: ({ pageParam }) => getPermissionAuditLogs(pageParam),
    initialPageParam: 0,
    getNextPageParam: getNextPageParam(AUDIT_PAGE_SIZE),
    enabled,
  })
}

/**
 * Saves every role with pending edits, one RPC per role in sequence (the RPC
 * takes a single role). Roles saved before a failure stay saved; the draft
 * for those is dropped by the caller via `onRoleSaved`.
 */
export function useSaveRolePermissions({
  onRoleSaved,
}: {
  onRoleSaved: (role: UserRole) => void
}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (draft: PermissionDraft) => {
      let changed = 0
      for (const [role, changes] of Object.entries(draft) as [
        UserRole,
        Record<string, boolean>,
      ][]) {
        if (!changes || Object.keys(changes).length === 0) continue
        try {
          changed += await updateRolePermissions({ role, changes })
        } catch (error) {
          throw new Error(`${ROLE_LABELS[role]}: ${getErrorMessage(error)}`, {
            cause: error,
          })
        }
        onRoleSaved(role)
      }
      return changed
    },
    onSuccess: (changed) =>
      toast.add({
        title: "Permissions saved",
        description: `${changed} ${changed === 1 ? "change" : "changes"} applied.`,
        type: "success",
      }),
    onError: (error) =>
      toast.add({
        title: "Unable to save permissions",
        description: getErrorMessage(error),
        type: "error",
      }),
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: configurationKeys.allRolePermissions(),
        }),
        queryClient.invalidateQueries({ queryKey: configurationKeys.audit() }),
        // A person's role values come from these.
        queryClient.invalidateQueries({
          queryKey: configurationKeys.allUserPermissions(),
        }),
        // The signed-in user's own access may have changed too.
        queryClient.invalidateQueries({ queryKey: permissionKeys.all }),
      ])
    },
  })
}
