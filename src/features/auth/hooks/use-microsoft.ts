import { useMutation } from "@tanstack/react-query"
import { signInWithMicrosoft } from "@/features/auth/services/microsoft.service"

export function useMicrosoft() {
  return useMutation({
    mutationFn: signInWithMicrosoft,
  })
}
