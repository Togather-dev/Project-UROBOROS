import { Icon } from "@iconify/react"

/**
 * The glyph for a `notification_type`, as v2 groups them. Unknown or null
 * types fall back to the bell rather than an empty badge.
 */
function iconFor(type?: string | null) {
  switch (type) {
    case "announcement_created":
    case "group_announcement":
    case "website_update":
      return "mingcute:announcement-line"

    case "event_created":
    case "event_assigned":
    case "event_upcoming":
    case "event_volunteer_replaced":
    case "event_volunteer_removed":
      return "mingcute:calendar-2-line"

    case "comment":
    case "reply":
    case "feedback_submitted":
    case "feedback_updated":
      return "mingcute:chat-3-line"

    case "feature_request_submitted":
    case "feature_request_updated":
      return "mingcute:send-plane-line"

    case "ministry_assigned":
    case "ministry_coordinator_removed":
      return "mingcute:church-line"

    case "group_created":
    case "group_permissions_updated":
      return "mingcute:group-line"

    case "family_invitation":
      return "mingcute:link-line"

    case "permissions_updated":
      return "mingcute:shield-line"

    case "poll_expired":
      return "mingcute:time-line"

    default:
      return "mingcute:notification-line"
  }
}

export function NotificationTypeIcon({
  type,
  className,
}: {
  type?: string | null
  className?: string
}) {
  return <Icon icon={iconFor(type)} aria-hidden="true" className={className} />
}
