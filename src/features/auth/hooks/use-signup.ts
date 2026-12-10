import { toast } from "@/components/ui/toast"
import type { CreateProfileInput } from "@/features/auth/schemas/createProfileSchema"
import { signUp } from "@/features/auth/services/signUp.service"
import { useMutation } from "@tanstack/react-query"

export function useSignUp() {
  return useMutation({
    mutationFn: (input: CreateProfileInput) => signUp(input),
    onError: (error) => {
      toast.add({
        title: "Registration failed",
        description: error.message,
        type: "error",
      })
    },
  })
}
