import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { familyKeys, PROFILE_KEY } from "@/features/profile/hooks/profile-keys"
import {
  updateCurrentUser,
  updateProfileDetails,
  type UpdateCurrentUserInput,
  type UpdateProfileDetailsInput,
} from "@/features/profile/services/profile.service"
import { getErrorMessage } from "@/lib/errors"

function useUserId() {
  const { user } = useAuth()
  return user?.id
}

function requireUser(userId: string | undefined) {
  if (!userId) throw new Error("You need to be signed in to do that.")
  return userId
}

/** Saves Edit Profile (picture and details); the sidebar refreshes with it. */
export function useUpdateCurrentUser() {
  const queryClient = useQueryClient()
  const userId = useUserId()

  return useMutation({
    mutationFn: (input: Omit<UpdateCurrentUserInput, "userId">) =>
      updateCurrentUser({ ...input, userId: requireUser(userId) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY })
      queryClient.invalidateQueries({ queryKey: familyKeys.all })
      toast.add({ type: "success", description: "Profile updated." })
    },
    onError: (error) =>
      toast.add({ type: "error", description: getErrorMessage(error) }),
  })
}

/** Saves one About You field: ethnicity, gender or birth month. */
export function useUpdateProfileDetails() {
  const queryClient = useQueryClient()
  const userId = useUserId()

  return useMutation({
    mutationFn: (input: Omit<UpdateProfileDetailsInput, "userId">) =>
      updateProfileDetails({ ...input, userId: requireUser(userId) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY })
      toast.add({ type: "success", description: "Saved." })
    },
    onError: (error) =>
      toast.add({ type: "error", description: getErrorMessage(error) }),
  })
}
