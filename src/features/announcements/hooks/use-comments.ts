import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/auth/hooks/use-auth"
import {
  commentKeys,
  patchCachedAnnouncement,
  withCountDelta,
} from "@/features/announcements/hooks/announcement-keys"
import {
  COMMENTS_PAGE_SIZE,
  createComment,
  deleteComment,
  getComments,
  updateComment,
} from "@/features/announcements/services/announcements.service"
import { getErrorMessage } from "@/lib/errors"
import { getNextPageParam } from "@/lib/pagination"

export function useComments(announcementId: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: commentKeys.list(announcementId),
    queryFn: ({ pageParam }) => getComments(announcementId, pageParam),
    initialPageParam: 0,
    getNextPageParam: getNextPageParam(COMMENTS_PAGE_SIZE),
    enabled,
  })
}

function showError(title: string) {
  return (error: unknown) =>
    toast.add({ title, description: getErrorMessage(error), type: "error" })
}

export function useCreateComment(announcementId: string) {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: (content: string) =>
      createComment(announcementId, user!.id, content),
    onSuccess: async () => {
      patchCachedAnnouncement(queryClient, announcementId, (item) => ({
        ...item,
        comments: withCountDelta(item.comments, 1),
      }))
      await queryClient.invalidateQueries({
        queryKey: commentKeys.list(announcementId),
      })
    },
    onError: showError("Unable to post comment"),
  })
}

export function useUpdateComment(announcementId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, content }: { id: string; content: string }) =>
      updateComment(id, content),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: commentKeys.list(announcementId),
      }),
    onError: showError("Unable to edit comment"),
  })
}

export function useDeleteComment(announcementId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteComment,
    onSuccess: async () => {
      patchCachedAnnouncement(queryClient, announcementId, (item) => ({
        ...item,
        comments: withCountDelta(item.comments, -1),
      }))
      await queryClient.invalidateQueries({
        queryKey: commentKeys.list(announcementId),
      })
      toast.add({ title: "Comment deleted", type: "success" })
    },
    onError: showError("Unable to delete comment"),
  })
}
