import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/auth/hooks/use-auth"
import {
  likeKeys,
  patchCachedAnnouncement,
  withCountDelta,
} from "@/features/announcements/hooks/announcement-keys"
import {
  getAnnouncementLikers,
  getMyLikedAnnouncementIds,
  likeAnnouncement,
  unlikeAnnouncement,
} from "@/features/announcements/services/announcements.service"
import { getErrorMessage } from "@/lib/errors"

/** Ids of every announcement the signed-in user has liked. */
export function useMyLikedAnnouncementIds() {
  const { user } = useAuth()
  const userId = user?.id

  return useQuery({
    queryKey: likeKeys.mine(userId),
    queryFn: () => getMyLikedAnnouncementIds(userId!),
    enabled: Boolean(userId),
    select: (ids) => new Set(ids),
  })
}

/** Optimistic like toggle: flips the heart and the count, rolls back on error. */
export function useToggleLike() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const userId = user?.id

  return useMutation({
    mutationFn: ({
      announcementId,
      liked,
    }: {
      announcementId: string
      liked: boolean
    }) =>
      liked
        ? unlikeAnnouncement(announcementId, userId!)
        : likeAnnouncement(announcementId, userId!),
    onMutate: async ({ announcementId, liked }) => {
      const key = likeKeys.mine(userId)
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<string[]>(key)

      queryClient.setQueryData<string[]>(key, (ids = []) =>
        liked
          ? ids.filter((id) => id !== announcementId)
          : [...ids, announcementId]
      )
      patchCachedAnnouncement(queryClient, announcementId, (item) => ({
        ...item,
        announcement_likes: withCountDelta(
          item.announcement_likes,
          liked ? -1 : 1
        ),
      }))

      return { previous }
    },
    onError: (error, { announcementId, liked }, context) => {
      queryClient.setQueryData(likeKeys.mine(userId), context?.previous)
      patchCachedAnnouncement(queryClient, announcementId, (item) => ({
        ...item,
        announcement_likes: withCountDelta(
          item.announcement_likes,
          liked ? 1 : -1
        ),
      }))
      toast.add({
        title: "Unable to update like",
        description: getErrorMessage(error),
        type: "error",
      })
    },
    onSettled: (_data, _error, { announcementId }) =>
      queryClient.invalidateQueries({
        queryKey: likeKeys.likers(announcementId),
      }),
  })
}

export function useAnnouncementLikers(
  announcementId: string,
  enabled: boolean
) {
  return useQuery({
    queryKey: likeKeys.likers(announcementId),
    queryFn: () => getAnnouncementLikers(announcementId),
    enabled,
  })
}
