import { useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { useAuth } from "@/features/auth/hooks/use-auth"
import { notificationKeys } from "@/features/notifications/hooks/notification-keys"
import {
  subscribeToNotifications,
  unsubscribeFromNotifications,
} from "@/features/notifications/services/notifications.service"

/**
 * Keeps the badge and feed live: any insert, read or delete on the signed-in
 * user's `user_notifications` refetches them. Mounted once, in `MainLayout`.
 */
export function useNotificationsRealtime() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const userId = user?.id

  useEffect(() => {
    if (!userId) return

    const channel = subscribeToNotifications(userId, () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all })
    })

    return () => unsubscribeFromNotifications(channel)
  }, [queryClient, userId])
}
