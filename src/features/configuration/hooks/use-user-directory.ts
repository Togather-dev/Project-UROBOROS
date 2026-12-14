import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { ROLE_LABELS, type UserRole } from "@/constants/roles"
import { configurationKeys } from "@/features/configuration/hooks/configuration-keys"
import {
  getUserDirectory,
  updateUserRole,
} from "@/features/configuration/services/users.service"
import { permissionKeys } from "@/features/permissions/hooks/use-permissions"
import { getErrorMessage } from "@/lib/errors"

export function useUserDirectory(role: UserRole, page: number, search: string) {
  return useQuery({
    queryKey: configurationKeys.userPage(role, page, search),
    queryFn: () => getUserDirectory({ role, page, search }),
    placeholderData: keepPreviousData,
  })
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateUserRole,
    onSuccess: (_changed, { role }) =>
      toast.add({
        title: "Role updated",
        description: `Now a ${ROLE_LABELS[role].toLowerCase()}.`,
        type: "success",
      }),
    onError: (error) =>
      toast.add({
        title: "Unable to change role",
        description: getErrorMessage(error),
        type: "error",
      }),
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: configurationKeys.users() }),
        // A new role clears the settings made just for that person.
        queryClient.invalidateQueries({
          queryKey: configurationKeys.allUserPermissions(),
        }),
        // Changing your own role changes your profile and permissions.
        queryClient.invalidateQueries({ queryKey: ["profile"] }),
        queryClient.invalidateQueries({ queryKey: permissionKeys.all }),
      ])
    },
  })
}
