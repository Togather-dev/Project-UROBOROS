import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { notificationKeys } from "@/features/notifications/hooks/notification-keys"
import {
  NOTIFICATIONS_PAGE_SIZE,
  clearAllNotifications,
  deleteNotification,
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/features/notifications/services/notifications.service"
import type { UserNotification } from "@/features/notifications/types/notification.types"
import { getErrorMessage } from "@/lib/errors"
import { getNextPageParam } from "@/lib/pagination"

type NotificationPages = InfiniteData<UserNotification[], number>

function requireUser(userId: string | undefined) {
  if (!userId) throw new Error("You need to be signed in to do that.")
  return userId
}

/** The feed, a page at a time. Only fetched while the panel is open. */
export function useNotifications({ enabled = true } = {}) {
  const { user } = useAuth()
  const userId = user?.id

  return useInfiniteQuery({
    queryKey: notificationKeys.list(userId),
    queryFn: ({ pageParam }) =>
      getNotifications(requireUser(userId), pageParam),
    initialPageParam: 0,
    getNextPageParam: getNextPageParam<UserNotification>(
      NOTIFICATIONS_PAGE_SIZE
    ),
    enabled: enabled && Boolean(userId),
  })
}

/** The badge on the sidebar button; kept live by realtime. */
export function useUnreadNotificationCount() {
  const { user } = useAuth()
  const userId = user?.id

  return useQuery({
    queryKey: notificationKeys.unreadCount(userId),
    queryFn: () => getUnreadNotificationCount(requireUser(userId)),
    enabled: Boolean(userId),
  })
}

/** Patches the cached feed and badge so a change shows before the refetch. */
function useOptimisticFeed() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const listKey = notificationKeys.list(user?.id)
  const countKey = notificationKeys.unreadCount(user?.id)

  const patch = async (
    update: (pages: NotificationPages) => NotificationPages,
    countUpdate: (count: number) => number
  ) => {
    await queryClient.cancelQueries({ queryKey: notificationKeys.all })
    const previous = {
      list: queryClient.getQueryData<NotificationPages>(listKey),
      count: queryClient.getQueryData<number>(countKey),
    }
    queryClient.setQueryData<NotificationPages>(listKey, (pages) =>
      pages ? update(pages) : pages
    )
    queryClient.setQueryData<number>(countKey, (count) =>
      count === undefined ? count : Math.max(0, countUpdate(count))
    )
    return previous
  }

  const rollback = (previous?: {
    list?: NotificationPages
    count?: number
  }) => {
    if (!previous) return
    queryClient.setQueryData(listKey, previous.list)
    queryClient.setQueryData(countKey, previous.count)
  }

  const settle = () =>
    queryClient.invalidateQueries({ queryKey: notificationKeys.all })

  return { patch, rollback, settle, userId: user?.id }
}

function mapRows(
  pages: NotificationPages,
  map: (rows: UserNotification[]) => UserNotification[]
): NotificationPages {
  return { ...pages, pages: pages.pages.map(map) }
}

function isUnread(notification: UserNotification) {
  return !notification.is_read
}

function findRow(pages: NotificationPages | undefined, id: string) {
  return pages?.pages.flat().find((row) => row.id === id)
}

/**
 * Optimistic: the row that fires this usually navigates away on the same
 * click, so waiting for the round trip would leave it looking unread.
 */
export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient()
  const { patch, rollback, settle, userId } = useOptimisticFeed()

  return useMutation({
    mutationFn: markNotificationAsRead,
    onMutate: (id) => {
      const row = findRow(
        queryClient.getQueryData<NotificationPages>(
          notificationKeys.list(userId)
        ),
        id
      )
      return patch(
        (pages) =>
          mapRows(pages, (rows) =>
            rows.map((item) =>
              item.id === id ? { ...item, is_read: true } : item
            )
          ),
        (count) => (row && isUnread(row) ? count - 1 : count)
      )
    },
    onError: (error, _id, previous) => {
      rollback(previous)
      toast.add({ type: "error", description: getErrorMessage(error) })
    },
    onSettled: settle,
  })
}

export function useMarkAllNotificationsAsRead() {
  const { patch, rollback, settle, userId } = useOptimisticFeed()

  return useMutation({
    mutationFn: () => markAllNotificationsAsRead(requireUser(userId)),
    onMutate: () =>
      patch(
        (pages) =>
          mapRows(pages, (rows) =>
            rows.map((row) => ({ ...row, is_read: true }))
          ),
        () => 0
      ),
    onSuccess: () =>
      toast.add({ type: "success", description: "All marked as read." }),
    onError: (error, _input, previous) => {
      rollback(previous)
      toast.add({ type: "error", description: getErrorMessage(error) })
    },
    onSettled: settle,
  })
}

export function useDeleteNotification() {
  const queryClient = useQueryClient()
  const { patch, rollback, settle, userId } = useOptimisticFeed()

  return useMutation({
    mutationFn: deleteNotification,
    onMutate: (id) => {
      const row = findRow(
        queryClient.getQueryData<NotificationPages>(
          notificationKeys.list(userId)
        ),
        id
      )
      return patch(
        (pages) =>
          mapRows(pages, (rows) => rows.filter((item) => item.id !== id)),
        (count) => (row && isUnread(row) ? count - 1 : count)
      )
    },
    onError: (error, _id, previous) => {
      rollback(previous)
      toast.add({ type: "error", description: getErrorMessage(error) })
    },
    onSettled: settle,
  })
}

export function useClearAllNotifications() {
  const { patch, rollback, settle, userId } = useOptimisticFeed()

  return useMutation({
    mutationFn: () => clearAllNotifications(requireUser(userId)),
    onMutate: () =>
      patch(
        () => ({ pages: [[]], pageParams: [0] }),
        () => 0
      ),
    onSuccess: () =>
      toast.add({ type: "success", description: "Notifications cleared." }),
    onError: (error, _input, previous) => {
      rollback(previous)
      toast.add({ type: "error", description: getErrorMessage(error) })
    },
    onSettled: settle,
  })
}
