import { createContext, useContext } from "react"

import type { Announcement } from "@/features/announcements/types/announcement.types"

/**
 * Which feed the announcement components are rendering for. The parish feed
 * is the default; a ministry group wraps its tab in a provider so the same
 * card, composer, pin dialog and comments follow that group's rules.
 */
export type GroupAnnouncementScope = {
  kind: "group"
  groupId: string
  ministryId: string
  groupName: string
  /** The group's "Post announcements" switch (coordinators always hold it). */
  canPost: boolean
  /** "Manage announcements": edit, delete and pin anyone's posts. */
  canManage: boolean
  /** "Moderate comments": edit or delete anyone's comments. */
  canModerateComments: boolean
}

export type AnnouncementScope = { kind: "parish" } | GroupAnnouncementScope

export const AnnouncementScopeContext = createContext<AnnouncementScope>({
  kind: "parish",
})

export function useAnnouncementScope() {
  return useContext(AnnouncementScopeContext)
}

/** The pin that applies in this feed: the parish slot or the group's own. */
export function scopedPin(
  announcement: Announcement,
  scope: AnnouncementScope
) {
  return scope.kind === "group" ? announcement.group_pin : announcement.pin
}

/** Where a post's permalink opens it, so the detail dialog uses the right rules. */
export function announcementLink(
  announcementId: string,
  scope: AnnouncementScope
) {
  return scope.kind === "group"
    ? `/ministries?groupId=${scope.groupId}&announcementId=${announcementId}`
    : `/announcements?announcementId=${announcementId}`
}
