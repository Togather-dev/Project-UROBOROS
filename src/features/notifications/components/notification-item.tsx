import { useState } from "react"

import { ActionMenu, ActionMenuItem } from "@/components/common/action-menu"
import { Item } from "@/components/ui/item"
import { Spinner } from "@/components/ui/spinner"
import { NotificationTypeIcon } from "@/features/notifications/components/notification-type-icon"
import {
  useDeleteNotification,
  useMarkNotificationAsRead,
} from "@/features/notifications/hooks/use-notifications"
import type { UserNotification } from "@/features/notifications/types/notification.types"
import { hrefForNotification } from "@/features/notifications/utils/notification-routes"
import { formatDateTime, timeAgo } from "@/lib/format"
import { cn } from "@/lib/utils"

interface NotificationItemProps {
  notification: UserNotification
  onOpen: (notification: UserNotification) => Promise<void>
}

/**
 * One row of the feed: type badge, title, body and when. Clicking marks it
 * read and opens what it's about; the ⋯ menu marks it read or deletes it.
 */
export function NotificationItem({
  notification,
  onOpen,
}: NotificationItemProps) {
  const { mutate: markAsRead } = useMarkNotificationAsRead()
  const { mutate: remove } = useDeleteNotification()
  const [opening, setOpening] = useState(false)

  const { title, body, type, entity_id } = notification.notification
  const unread = !notification.is_read
  // A group post's group is only looked up on click; whether it leads
  // anywhere doesn't depend on it.
  const hasLink = hrefForNotification(type, entity_id) !== null
  const interactive = hasLink || unread

  const handleOpen = async () => {
    setOpening(true)
    try {
      await onOpen(notification)
    } finally {
      setOpening(false)
    }
  }

  const content = (
    <>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full",
          unread ? "bg-brand-tint text-primary" : "bg-muted text-primary/70"
        )}
      >
        {opening ? (
          <Spinner className="size-4" />
        ) : (
          <NotificationTypeIcon type={type} className="size-5" />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-start gap-2">
          <span
            className={cn(
              "line-clamp-2 flex-1 text-sm leading-snug",
              unread
                ? "font-semibold text-primary"
                : "font-medium text-foreground/80"
            )}
          >
            {title || "Notification"}
          </span>
          {unread && (
            <span className="mt-1.5 size-2 shrink-0 rounded-full bg-destructive">
              <span className="sr-only">Unread</span>
            </span>
          )}
        </span>
        {body && (
          <span className="line-clamp-2 text-sm text-muted-foreground">
            {body}
          </span>
        )}
        <time
          dateTime={notification.created_at}
          title={formatDateTime(notification.created_at)}
          className="text-xs text-muted-foreground"
        >
          {timeAgo(notification.created_at)}
        </time>
      </span>
    </>
  )

  return (
    <Item
      className={cn(
        "flex-nowrap items-start gap-1 rounded-xl p-1 pr-0",
        unread && "bg-brand-surface/60"
      )}
    >
      {interactive ? (
        <button
          type="button"
          onClick={handleOpen}
          disabled={opening}
          className="flex min-w-0 flex-1 items-start gap-3 rounded-lg p-2 text-left transition-colors outline-none hover:bg-brand-surface focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          {content}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-start gap-3 p-2">
          {content}
        </div>
      )}

      <ActionMenu
        trigger="more"
        label={`Options for ${title || "notification"}`}
        title="Notification"
        className="mt-1"
      >
        {unread && (
          <ActionMenuItem
            icon="mingcute:check-circle-line"
            title="Mark as read"
            description="Clears its unread dot"
            onClick={() => markAsRead(notification.id)}
          />
        )}
        <ActionMenuItem
          icon="mingcute:delete-2-line"
          title="Delete"
          description="Removes it from your notifications"
          destructive
          onClick={() => remove(notification.id)}
        />
      </ActionMenu>
    </Item>
  )
}
