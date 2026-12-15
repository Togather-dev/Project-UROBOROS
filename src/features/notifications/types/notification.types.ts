import type { getNotifications } from "@/features/notifications/services/notifications.service"
import type { Database } from "@/types/database"

export type UserNotification = Awaited<
  ReturnType<typeof getNotifications>
>[number]

export type NotificationContent = UserNotification["notification"]

export type NotificationType = Database["public"]["Enums"]["notification_type"]
