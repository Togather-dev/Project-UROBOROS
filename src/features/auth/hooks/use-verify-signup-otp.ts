import { useMutation } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { verifySignUpOtp } from "@/features/auth/services/signUp.service"

type VerifySignUpOtpInput = {
  email: string
  token: string
}

export function useVerifySignUpOtp() {
  return useMutation({
    mutationFn: ({ email, token }: VerifySignUpOtpInput) =>
      verifySignUpOtp(email, token),
    onError: (error) => {
      toast.add({
        title: "Verification failed",
        description: error.message,
        type: "error",
      })
    },
  })
}
