import type { UserNotification } from "@/features/notifications/types/notification.types"

export type NotificationGroup = {
  title: string
  notifications: UserNotification[]
}

const DAY_MS = 24 * 60 * 60 * 1000

function bucketFor(iso: string, startOfToday: number) {
  const time = new Date(iso).getTime()

  if (time >= startOfToday) return "Today"
  if (time >= startOfToday - DAY_MS) return "Yesterday"
  if (time >= startOfToday - 7 * DAY_MS) return "This Week"
  return "Earlier"
}

/**
 * Splits the newest-first feed into Today / Yesterday / This Week / Earlier,
 * as v2 does. One pass: a new group starts whenever the bucket changes, so
 * appended older pages never regroup what's already shown.
 */
export function groupNotificationsByDate(
  notifications: UserNotification[]
): NotificationGroup[] {
  const startOfToday = new Date().setHours(0, 0, 0, 0)
  const groups: NotificationGroup[] = []

  for (const notification of notifications) {
    const title = bucketFor(notification.created_at, startOfToday)
    const current = groups.at(-1)

    if (current?.title === title) current.notifications.push(notification)
    else groups.push({ title, notifications: [notification] })
  }

  return groups
}
