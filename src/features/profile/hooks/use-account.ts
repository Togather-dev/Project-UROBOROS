import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/auth/hooks/use-auth"
import {
  deleteAccount,
  setPassword,
  updateEmail,
  updatePassword,
} from "@/features/profile/services/account.service"

/**
 * Whether the account has a password. Email sign-ups have an `email`
 * identity; an OAuth-only account has none until it sets one, which stamps
 * `has_password` in metadata. Either signal counts, as in v2.
 */
export function useHasPassword() {
  const { user } = useAuth()
  return (
    user?.identities?.some((identity) => identity.provider === "email") ||
    user?.user_metadata?.has_password === true
  )
}

// These dialogs show the error inline, beside the field it concerns, so the
// hooks only toast success.

export function useUpdatePassword() {
  return useMutation({
    mutationFn: updatePassword,
    onSuccess: () =>
      toast.add({ type: "success", description: "Password updated." }),
  })
}

export function useSetPassword() {
  return useMutation({
    mutationFn: setPassword,
    onSuccess: () =>
      toast.add({ type: "success", description: "Password set." }),
  })
}

export function useUpdateEmail() {
  return useMutation({
    mutationFn: updateEmail,
    onSuccess: () =>
      toast.add({
        type: "success",
        title: "Check your inbox",
        description: "Open the link we sent to confirm your new email.",
      }),
  })
}

/** Signing out flips the auth gate, which takes the user to the landing page. */
export function useDeleteAccount() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => queryClient.clear(),
  })
}
