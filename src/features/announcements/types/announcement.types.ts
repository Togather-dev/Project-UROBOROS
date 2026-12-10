import type {
  getAnnouncementLikers,
  getAnnouncements,
  getComments,
} from "@/features/announcements/services/announcements.service"

// Derived from what the queries actually return, so they stay in step with the
// select strings and the generated Database types.
export type Announcement = Awaited<ReturnType<typeof getAnnouncements>>[number]

export type AnnouncementAuthor = Announcement["author"]

export type AnnouncementFile = Announcement["announcement_files"][number]

export type AnnouncementPin = Announcement["pin"]

export type AnnouncementLiker = Awaited<
  ReturnType<typeof getAnnouncementLikers>
>[number]

export type Comment = Awaited<ReturnType<typeof getComments>>[number]
