import { useMutation } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { resendSignUpOtp } from "@/features/auth/services/signUp.service"

export function useResendSignUpOtp() {
  return useMutation({
    mutationFn: resendSignUpOtp,
    onError: (error) => {
      toast.add({
        title: "Unable to resend the code",
        description: error.message,
        type: "error",
      })
    },
  })
}
