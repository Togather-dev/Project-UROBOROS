import { useMemo, type ReactNode } from "react"
import { Icon } from "@iconify/react"

import { ActionMenu, ActionMenuItem } from "@/components/common/action-menu"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { NotificationItem } from "@/features/notifications/components/notification-item"
import {
  useMarkAllNotificationsAsRead,
  useNotifications,
} from "@/features/notifications/hooks/use-notifications"
import { useOpenNotification } from "@/features/notifications/hooks/use-open-notification"
import { groupNotificationsByDate } from "@/features/notifications/utils/notification-groups"
import { useInView } from "@/hooks/use-in-view"
import { cn } from "@/lib/utils"

interface NotificationsPanelProps {
  /** The popover's or sheet's own title element, so it names the popup. */
  title: ReactNode
  /** Closes the popup, after opening a notification too. */
  onClose: () => void
  /** Asks to clear the feed; the confirm lives outside the popup. */
  onRequestClearAll: () => void
  /** Adds a close button, for the phone sheet. */
  showCloseButton?: boolean
  className?: string
}

/**
 * The feed inside the sidebar popover and the phone sheet: a header with the
 * list-wide actions, then the rows under Today / Yesterday / This Week /
 * Earlier headings in one scroll area, loading older pages as you scroll.
 */
export function NotificationsPanel({
  title,
  onClose,
  onRequestClearAll,
  showCloseButton = false,
  className,
}: NotificationsPanelProps) {
  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useNotifications()
  const { mutate: markAllAsRead } = useMarkAllNotificationsAsRead()
  const openNotification = useOpenNotification(onClose)

  const notifications = useMemo(() => data?.pages.flat() ?? [], [data])
  const groups = useMemo(
    () => groupNotificationsByDate(notifications),
    [notifications]
  )
  const hasUnread = notifications.some((row) => !row.is_read)

  const sentinelRef = useInView<HTMLDivElement>(() => void fetchNextPage(), {
    enabled: Boolean(hasNextPage) && !isFetchingNextPage,
    rootMargin: "200px",
  })

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <header className="flex shrink-0 items-center gap-2 border-b border-brand-outline py-2 pr-2 pl-5">
        <div className="min-w-0 flex-1">{title}</div>
        {notifications.length > 0 && (
          <ActionMenu
            trigger="more"
            label="Notification options"
            title="All notifications"
          >
            {hasUnread && (
              <ActionMenuItem
                icon="mingcute:check-circle-line"
                title="Mark all as read"
                description="Clears every unread dot"
                onClick={() => markAllAsRead()}
              />
            )}
            <ActionMenuItem
              icon="mingcute:delete-2-line"
              title="Clear all"
              description="Permanently deletes all your notifications"
              destructive
              onClick={onRequestClearAll}
            />
          </ActionMenu>
        )}
        {showCloseButton && (
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Close notifications"
            className="text-primary"
            onClick={onClose}
          >
            <Icon icon="mingcute:close-line" className="size-5" />
          </Button>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner className="size-6 text-primary" />
          </div>
        ) : isError && !data ? (
          <Empty className="py-12">
            <EmptyHeader>
              <EmptyTitle>Couldn't load notifications</EmptyTitle>
              <EmptyDescription>
                Check your connection and try again.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                variant="outline"
                disabled={isRefetching}
                onClick={() => void refetch()}
              >
                {isRefetching && <Spinner />}
                Try again
              </Button>
            </EmptyContent>
          </Empty>
        ) : notifications.length === 0 ? (
          <Empty className="py-12">
            <EmptyHeader>
              <EmptyMedia className="size-16 rounded-full bg-brand-tint text-primary">
                <Icon icon="mingcute:notification-line" className="size-8" />
              </EmptyMedia>
              <EmptyTitle className="text-primary">
                No notifications yet
              </EmptyTitle>
              <EmptyDescription>
                You're all caught up. We'll let you know when something happens.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="pb-2">
            {groups.map((group) => (
              <section key={group.title} aria-label={group.title}>
                <h3 className="sticky top-0 z-10 bg-popover/95 px-5 pt-3 pb-1.5 text-xs font-semibold tracking-wide text-primary/70 uppercase backdrop-blur-sm">
                  {group.title}
                </h3>
                <ul className="flex flex-col gap-1 px-2">
                  {group.notifications.map((notification) => (
                    <li key={notification.id}>
                      <NotificationItem
                        notification={notification}
                        onOpen={openNotification}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <div ref={sentinelRef} aria-hidden="true" />
            {isFetchingNextPage && (
              <div className="flex justify-center py-3">
                <Spinner className="size-5 text-primary" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
