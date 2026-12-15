/** Types whose `entity_id` is an announcement, parish or group. */
const ANNOUNCEMENT_TYPES = new Set(["group_announcement", "comment", "reply"])

/**
 * Whether opening this notification needs the announcement's group first
 * (see `hrefForNotification`'s `groupId`).
 */
export function needsAnnouncementGroup(
  type?: string | null,
  entityId?: string | null
) {
  return Boolean(entityId && type && ANNOUNCEMENT_TYPES.has(type))
}

function announcementHref(announcementId: string, groupId?: string | null) {
  const params = new URLSearchParams({ announcementId })
  if (groupId) {
    params.set("groupId", groupId)
    return `/ministries?${params}`
  }
  return `/announcements?${params}`
}

function query(path: string, values: Record<string, string>) {
  return `${path}?${new URLSearchParams(values)}`
}

/**
 * Where a notification takes the user: v2's `notification-routes.ts`, mapped
 * to the web's URLs. `null` means nowhere to go, so the row only marks itself
 * read. `groupId` is the announcement's group for the types in
 * `needsAnnouncementGroup`, so a group post opens under that group.
 */
export function hrefForNotification(
  type?: string | null,
  entityId?: string | null,
  groupId?: string | null
): string | null {
  switch (type) {
    case "announcement_created":
      // A notification can outlive its announcement, and older rows may
      // predate entity_id.
      return entityId ? announcementHref(entityId) : "/announcements"

    case "group_announcement":
    case "comment":
    case "reply":
      return entityId ? announcementHref(entityId, groupId) : null

    case "event_created":
    case "event_assigned":
    case "event_upcoming":
    case "event_volunteer_replaced":
    case "event_volunteer_removed":
      // entity_id is the event (a reminder's too, never the series).
      return entityId ? query("/events", { eventId: entityId }) : "/events"

    case "ministry_assigned":
      // entity_id is the ministry.
      return entityId
        ? query("/ministries", { ministryId: entityId })
        : "/ministries"

    case "group_permissions_updated":
      // entity_id is the group.
      return entityId ? query("/ministries", { groupId: entityId }) : null

    case "ministry_coordinator_removed":
      return "/ministries"

    // A new submission goes to admins, so it opens the inbox; an update goes
    // to its author, so it opens their own submissions.
    case "feedback_submitted":
      return entityId
        ? query("/profile/feedback-inbox", { kind: "feedback", id: entityId })
        : null

    case "feature_request_submitted":
      return entityId
        ? query("/profile/feedback-inbox", {
            kind: "feature_request",
            id: entityId,
          })
        : null

    case "feedback_updated":
      return entityId
        ? query("/profile/submissions", { kind: "feedback", id: entityId })
        : null

    case "feature_request_updated":
      return entityId
        ? query("/profile/submissions", {
            kind: "feature_request",
            id: entityId,
          })
        : null

    // Accept and Decline live on the Family page.
    case "family_invitation":
      return "/profile/family"

    // Profile's Management rows follow the person's permissions.
    case "permissions_updated":
      return "/profile"

    default:
      return null
  }
}
