import type { RealtimeChannel } from "@supabase/supabase-js"

import { PermissionDeniedError } from "@/lib/errors"
import { getPageRange } from "@/lib/pagination"
import { supabase } from "@/lib/supabase"

export const NOTIFICATIONS_PAGE_SIZE = 15

const NOTIFICATION_SELECT =
  "id, is_read, created_at, notification:notifications(id, title, body, type, entity_id, created_at)"

/** Rows past `expires_at` are hidden; a null `expires_at` never expires. */
function notExpired() {
  return `expires_at.is.null,expires_at.gt.${new Date().toISOString()}`
}

/**
 * The signed-in user's feed, newest first. Reads `user_notifications` (the
 * per-recipient copy) rather than `notifications` (the shared content), so
 * `is_read` is per person.
 */
export async function getNotifications(userId: string, page: number) {
  const { from, to } = getPageRange(page, NOTIFICATIONS_PAGE_SIZE)

  const { data, error } = await supabase
    .from("user_notifications")
    .select(NOTIFICATION_SELECT)
    .eq("receiver_id", userId)
    .or(notExpired())
    .order("created_at", { ascending: false })
    .range(from, to)

  if (error) throw error
  return data
}

/** `is_read` is nullable: a row never written counts as unread. */
export async function getUnreadNotificationCount(userId: string) {
  const { count, error } = await supabase
    .from("user_notifications")
    .select("id", { count: "exact", head: true })
    .eq("receiver_id", userId)
    .or(notExpired())
    .or("is_read.is.null,is_read.eq.false")

  if (error) throw error
  return count ?? 0
}

export async function markNotificationAsRead(userNotificationId: string) {
  const { data, error } = await supabase
    .from("user_notifications")
    .update({ is_read: true })
    .eq("id", userNotificationId)
    .select("id")

  if (error) throw error
  if (!data.length)
    throw new PermissionDeniedError("That notification is no longer there.")
}

/** Nothing unread is not an error, so no row check here. */
export async function markAllNotificationsAsRead(userId: string) {
  const { error } = await supabase
    .from("user_notifications")
    .update({ is_read: true })
    .eq("receiver_id", userId)
    .or("is_read.is.null,is_read.eq.false")

  if (error) throw error
}

export async function deleteNotification(userNotificationId: string) {
  const { data, error } = await supabase
    .from("user_notifications")
    .delete()
    .eq("id", userNotificationId)
    .select("id")

  if (error) throw error
  if (!data.length)
    throw new PermissionDeniedError("That notification is no longer there.")
}

/** Permanently deletes the user's whole feed. */
export async function clearAllNotifications(userId: string) {
  const { error } = await supabase
    .from("user_notifications")
    .delete()
    .eq("receiver_id", userId)

  if (error) throw error
}

/**
 * The group an announcement was posted in, or null for the parish feed (or a
 * post that's gone). Comments and group posts link to the group when there is
 * one, so the post opens under that group's rules.
 */
export async function getAnnouncementGroupId(announcementId: string) {
  const { data, error } = await supabase
    .from("announcements")
    .select("group_id")
    .eq("id", announcementId)
    .maybeSingle()

  if (error) throw error
  return data?.group_id ?? null
}

/**
 * Calls `onChange` whenever a row of this user's feed is added, read or
 * deleted. `user_notifications` is in the `supabase_realtime` publication.
 */
export function subscribeToNotifications(
  userId: string,
  onChange: () => void
): RealtimeChannel {
  return supabase
    .channel(`user-notifications:${userId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "user_notifications",
        filter: `receiver_id=eq.${userId}`,
      },
      onChange
    )
    .subscribe()
}

export function unsubscribeFromNotifications(channel: RealtimeChannel) {
  void supabase.removeChannel(channel)
}
