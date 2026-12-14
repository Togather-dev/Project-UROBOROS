import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { profileKeys } from "@/features/profile/hooks/profile-keys"
import {
  fetchNotificationPreferences,
  setNotificationPreference,
  type NotificationPreferenceKey,
  type NotificationPreferences,
} from "@/features/profile/services/profile.service"
import { getErrorMessage } from "@/lib/errors"

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  general_announcements: false,
  ministry_updates: false,
  comments: false,
  submission_updates: false,
  upcoming_events: false,
}

/** The signed-in user's notification switches; all off until they save any. */
export function useNotificationPreferences() {
  const { user } = useAuth()

  return useQuery({
    queryKey: profileKeys.notificationPreferences(user?.id),
    queryFn: () => fetchNotificationPreferences(user!.id),
    enabled: Boolean(user),
  })
}

/**
 * Flips one switch. The cache updates first so the switch moves on click, and
 * rolls back if the write fails so it never shows what wasn't saved.
 */
export function useSetNotificationPreference() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const queryKey = profileKeys.notificationPreferences(user?.id)

  return useMutation({
    mutationFn: (input: { key: NotificationPreferenceKey; value: boolean }) => {
      if (!user) throw new Error("You need to be signed in to do that.")
      return setNotificationPreference({ ...input, userId: user.id })
    },
    onMutate: async ({ key, value }) => {
      await queryClient.cancelQueries({ queryKey })
      const previous =
        queryClient.getQueryData<NotificationPreferences>(queryKey)
      queryClient.setQueryData<NotificationPreferences>(queryKey, (old) => ({
        ...(old ?? DEFAULT_NOTIFICATION_PREFERENCES),
        [key]: value,
      }))
      return { previous }
    },
    onError: (error, _input, context) => {
      if (context?.previous)
        queryClient.setQueryData(queryKey, context.previous)
      toast.add({ type: "error", description: getErrorMessage(error) })
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  })
}
