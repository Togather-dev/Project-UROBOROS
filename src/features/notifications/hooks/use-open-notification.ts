import { useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"

import { notificationKeys } from "@/features/notifications/hooks/notification-keys"
import { useMarkNotificationAsRead } from "@/features/notifications/hooks/use-notifications"
import { getAnnouncementGroupId } from "@/features/notifications/services/notifications.service"
import type { UserNotification } from "@/features/notifications/types/notification.types"
import {
  hrefForNotification,
  needsAnnouncementGroup,
} from "@/features/notifications/utils/notification-routes"

/**
 * Opening a notification: marks it read, then goes where it points. Comments
 * and group posts look up the post's group first, so a group post opens under
 * that group. `onNavigate` closes the panel.
 */
export function useOpenNotification(onNavigate?: () => void) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { mutate: markAsRead } = useMarkNotificationAsRead()

  return async (notification: UserNotification) => {
    const { type, entity_id: entityId } = notification.notification
    if (!notification.is_read) markAsRead(notification.id)

    let groupId: string | null = null
    if (entityId && needsAnnouncementGroup(type, entityId)) {
      // A post that's gone or out of reach opens on the parish feed, whose
      // dialog says so.
      groupId = await queryClient
        .fetchQuery({
          queryKey: notificationKeys.announcementGroup(entityId),
          queryFn: () => getAnnouncementGroupId(entityId),
          staleTime: Infinity,
        })
        .catch(() => null)
    }

    const href = hrefForNotification(type, entityId, groupId)
    if (!href) return

    onNavigate?.()
    navigate(href)
  }
}
