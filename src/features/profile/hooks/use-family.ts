import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { eventKeys } from "@/features/events/hooks/events-keys"
import { notificationKeys } from "@/features/notifications/hooks/notification-keys"
import { familyKeys } from "@/features/profile/hooks/profile-keys"
import {
  addChild,
  addParent,
  cancelFamilyInvitation,
  getFamily,
  getFamilyInvitations,
  inviteFamilyMember,
  removeChild,
  removeParent,
  respondToFamilyInvitation,
  updateChild,
  updateParent,
} from "@/features/profile/services/family.service"
import { getErrorMessage } from "@/lib/errors"

/** The signed-in user's guardians and children. */
export function useFamily() {
  const { user } = useAuth()

  return useQuery({
    queryKey: familyKeys.members(user?.id),
    queryFn: () => getFamily(user!.id),
    enabled: Boolean(user),
  })
}

/** Pending invitations sent or received, with the size of both households. */
export function useFamilyInvitations() {
  const { user } = useAuth()

  return useQuery({
    queryKey: familyKeys.invitations(user?.id),
    queryFn: getFamilyInvitations,
    enabled: Boolean(user),
  })
}

/**
 * A family mutation: refreshes the family (members, invitations, and the
 * household events register from) and
 * toasts the outcome. Pass `toastError: false` where a dialog shows it inline.
 */
function useFamilyMutation<TInput>(
  mutationFn: (input: TInput) => Promise<void>,
  success: string | ((input: TInput) => string),
  { toastError = true } = {}
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: (_data, input) => {
      queryClient.invalidateQueries({ queryKey: familyKeys.all })
      // Event registration lists the household too.
      queryClient.invalidateQueries({ queryKey: eventKeys.all })
      // Answering an invitation deletes its notification server-side.
      queryClient.invalidateQueries({ queryKey: notificationKeys.all })
      toast.add({
        type: "success",
        description: typeof success === "string" ? success : success(input),
      })
    },
    onError: (error) => {
      // An invitation may have expired or been withdrawn meanwhile.
      queryClient.invalidateQueries({ queryKey: familyKeys.all })
      if (toastError)
        toast.add({ type: "error", description: getErrorMessage(error) })
    },
  })
}

function useWithUser<TInput>(
  fn: (input: TInput & { userId: string }) => Promise<void>
) {
  const { user } = useAuth()
  return (input: TInput) => {
    if (!user) throw new Error("You need to be signed in to do that.")
    return fn({ ...input, userId: user.id })
  }
}

type NameInput = { firstName: string; lastName: string }

export function useAddParent() {
  const add = useWithUser<NameInput & { mobileNumber: string }>(addParent)
  return useFamilyMutation(add, "Guardian added.", { toastError: false })
}

export function useUpdateParent() {
  return useFamilyMutation(updateParent, "Guardian updated.", {
    toastError: false,
  })
}

export function useAddChild() {
  const add = useWithUser<NameInput>(addChild)
  return useFamilyMutation(add, "Child added.", { toastError: false })
}

export function useUpdateChild() {
  return useFamilyMutation(updateChild, "Child updated.", { toastError: false })
}

export function useRemoveParent() {
  return useFamilyMutation(removeParent, "Guardian removed.")
}

export function useRemoveChild() {
  return useFamilyMutation(removeChild, "Child removed.")
}

export function useInviteFamilyMember() {
  return useFamilyMutation(inviteFamilyMember, "Invitation sent.", {
    toastError: false,
  })
}

export function useCancelFamilyInvitation() {
  return useFamilyMutation(cancelFamilyInvitation, "Invitation cancelled.")
}

export function useRespondToFamilyInvitation() {
  return useFamilyMutation(respondToFamilyInvitation, ({ accept }) =>
    accept ? "Families linked." : "Invitation declined."
  )
}
