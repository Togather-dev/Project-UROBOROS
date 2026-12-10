import type { QueryClient } from "@tanstack/react-query"

import type { Announcement } from "@/features/announcements/types/announcement.types"

export const announcementKeys = {
  all: ["announcements"] as const,
  feed: () => [...announcementKeys.all, "feed"] as const,
  pinned: () => [...announcementKeys.all, "pinned"] as const,
  detail: (id: string) => [...announcementKeys.all, "detail", id] as const,
  // Under `all`, so likes, comments and edits patch and refresh them too.
  groupFeed: (groupId: string) =>
    [...announcementKeys.all, "group", groupId, "feed"] as const,
  groupPinned: (groupId: string) =>
    [...announcementKeys.all, "group", groupId, "pinned"] as const,
}

export const likeKeys = {
  all: ["announcement-likes"] as const,
  mine: (userId: string | undefined) =>
    [...likeKeys.all, "mine", userId] as const,
  likers: (announcementId: string) =>
    [...likeKeys.all, "likers", announcementId] as const,
}

export const commentKeys = {
  all: ["announcement-comments"] as const,
  list: (announcementId: string) =>
    [...commentKeys.all, announcementId] as const,
}

type AnnouncementCache =
  | Announcement
  | Announcement[]
  | { pages: Announcement[][]; pageParams: unknown[] }
  | undefined

/**
 * Applies `update` to one announcement wherever it's cached: the infinite
 * feed, the pinned list and its detail query. Used for optimistic like and
 * comment counts, so the feed doesn't refetch every page.
 */
export function patchCachedAnnouncement(
  queryClient: QueryClient,
  id: string,
  update: (announcement: Announcement) => Announcement
) {
  const patch = (item: Announcement) => (item.id === id ? update(item) : item)

  queryClient.setQueriesData<AnnouncementCache>(
    { queryKey: announcementKeys.all },
    (old) => {
      if (!old) return old
      if (Array.isArray(old)) return old.map(patch)
      if ("pages" in old)
        return { ...old, pages: old.pages.map((page) => page.map(patch)) }
      return patch(old)
    }
  )
}

/** `[{ count }]` embeds -> number. */
export function embeddedCount(embed: { count: number }[] | null | undefined) {
  return embed?.[0]?.count ?? 0
}

export function withCountDelta(
  embed: { count: number }[] | null | undefined,
  delta: number
) {
  return [{ count: Math.max(0, embeddedCount(embed) + delta) }]
}
