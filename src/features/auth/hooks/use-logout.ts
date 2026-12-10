import { useMutation, useQueryClient } from "@tanstack/react-query"

import { logout } from "@/features/auth/services/auth-service"

export function useLogout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.clear()
    },
  })
}
