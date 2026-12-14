import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { configurationKeys } from "@/features/configuration/hooks/configuration-keys"
import { AUDIT_PAGE_SIZE } from "@/features/configuration/services/role-permissions.service"
import {
  getDirectoryUser,
  getUserPermissionAuditLogs,
  getUserPermissions,
  setUserPermissions,
} from "@/features/configuration/services/user-permissions.service"
import type {
  UserPermission,
  UserPermissionAuditLog,
} from "@/features/configuration/types/configuration.types"
import { permissionKeys } from "@/features/permissions/hooks/use-permissions"
import { getErrorMessage } from "@/lib/errors"
import { getNextPageParam } from "@/lib/pagination"

/** One user's role settings, the settings made just for them, and the result. */
export function useUserPermissions(userId: string) {
  return useQuery({
    queryKey: configurationKeys.userPermissions(userId),
    queryFn: () => getUserPermissions(userId) as Promise<UserPermission[]>,
  })
}

/** One person's personal-permission history, newest first. */
export function useUserPermissionAuditLogs(userId: string) {
  return useInfiniteQuery({
    queryKey: configurationKeys.userPermissionAudit(userId),
    queryFn: ({ pageParam }) =>
      getUserPermissionAuditLogs({ userId, page: pageParam }) as Promise<
        UserPermissionAuditLog[]
      >,
    initialPageParam: 0,
    getNextPageParam: getNextPageParam<UserPermissionAuditLog>(AUDIT_PAGE_SIZE),
  })
}

/** Who the page is about, for a direct visit; the Users list passes it otherwise. */
export function useDirectoryUser(userId: string, enabled: boolean) {
  return useQuery({
    queryKey: configurationKeys.directoryUser(userId),
    queryFn: () => getDirectoryUser(userId),
    enabled,
  })
}

/**
 * Saves one user's pending settings in one call, then refreshes their page,
 * their history and the signed-in user's own permissions (in case they just
 * changed their own).
 */
export function useSaveUserPermissions() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: setUserPermissions,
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
    onSettled: async (_changed, _error, { userId }) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: configurationKeys.userPermissions(userId),
        }),
        queryClient.invalidateQueries({
          queryKey: configurationKeys.userPermissionAudit(userId),
        }),
        queryClient.invalidateQueries({ queryKey: permissionKeys.all }),
      ])
    },
  })
}
