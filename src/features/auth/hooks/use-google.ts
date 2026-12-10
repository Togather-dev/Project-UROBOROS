import { useMutation } from "@tanstack/react-query"
import { signInWithGoogle } from "@/features/auth/services/google.service"

export function useGoogle() {
  return useMutation({
    mutationFn: signInWithGoogle,
  })
}
