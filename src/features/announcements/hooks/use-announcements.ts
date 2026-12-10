import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/auth/hooks/use-auth"
import {
  announcementKeys,
  likeKeys,
} from "@/features/announcements/hooks/announcement-keys"
import {
  ANNOUNCEMENTS_PAGE_SIZE,
  createAnnouncement,
  deleteAnnouncement,
  getAnnouncement,
  getAnnouncements,
  getPinnedAnnouncements,
  pinAnnouncement,
  unpinAnnouncement,
  updateAnnouncement,
  updateAnnouncementPin,
  type PinInput,
} from "@/features/announcements/services/announcements.service"
import { getErrorMessage } from "@/lib/errors"
import { getNextPageParam } from "@/lib/pagination"

export function useAnnouncementsFeed() {
  return useInfiniteQuery({
    queryKey: announcementKeys.feed(),
    queryFn: ({ pageParam }) => getAnnouncements(pageParam),
    initialPageParam: 0,
    getNextPageParam: getNextPageParam(ANNOUNCEMENTS_PAGE_SIZE),
  })
}

export function usePinnedAnnouncements() {
  return useQuery({
    queryKey: announcementKeys.pinned(),
    queryFn: getPinnedAnnouncements,
  })
}

export function useAnnouncement(id: string | null) {
  return useQuery({
    queryKey: announcementKeys.detail(id ?? ""),
    queryFn: () => getAnnouncement(id!),
    enabled: Boolean(id),
  })
}

function useInvalidateAnnouncements() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: announcementKeys.all })
}

function showError(title: string) {
  return (error: unknown) =>
    toast.add({ title, description: getErrorMessage(error), type: "error" })
}

export type AnnouncementFormValues = {
  title: string
  content: string
  newFiles: File[]
  removedFileIds: string[]
}

export function useCreateAnnouncement() {
  const { user } = useAuth()
  const invalidate = useInvalidateAnnouncements()

  return useMutation({
    mutationFn: ({ title, content, newFiles }: AnnouncementFormValues) =>
      createAnnouncement({
        title,
        content,
        files: newFiles,
        userId: user!.id,
      }),
    onSuccess: () =>
      toast.add({ title: "Announcement posted", type: "success" }),
    onError: showError("Unable to post announcement"),
    // A failed upload still leaves the row behind, so refresh either way.
    onSettled: invalidate,
  })
}

export function useUpdateAnnouncement() {
  const invalidate = useInvalidateAnnouncements()

  return useMutation({
    mutationFn: (values: AnnouncementFormValues & { id: string }) =>
      updateAnnouncement(values),
    onSuccess: () =>
      toast.add({ title: "Announcement updated", type: "success" }),
    onError: showError("Unable to update announcement"),
    onSettled: invalidate,
  })
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAnnouncement,
    onSuccess: async (_data, id) => {
      queryClient.removeQueries({ queryKey: announcementKeys.detail(id) })
      queryClient.removeQueries({ queryKey: likeKeys.likers(id) })
      await queryClient.invalidateQueries({ queryKey: announcementKeys.feed() })
      await queryClient.invalidateQueries({
        queryKey: announcementKeys.pinned(),
      })
      toast.add({ title: "Announcement deleted", type: "success" })
    },
    onError: showError("Unable to delete announcement"),
  })
}

export function usePinAnnouncement() {
  const invalidate = useInvalidateAnnouncements()

  return useMutation({
    mutationFn: ({ isPinned, ...input }: PinInput & { isPinned: boolean }) =>
      isPinned ? updateAnnouncementPin(input) : pinAnnouncement(input),
    onSuccess: async (_data, { position, isPinned }) => {
      await invalidate()
      toast.add({
        title: isPinned ? "Pin updated" : "Announcement pinned",
        description: `Shown as Pin ${position}.`,
        type: "success",
      })
    },
    onError: showError("Unable to pin announcement"),
  })
}

export function useUnpinAnnouncement() {
  const invalidate = useInvalidateAnnouncements()

  return useMutation({
    mutationFn: unpinAnnouncement,
    onSuccess: async () => {
      await invalidate()
      toast.add({ title: "Announcement unpinned", type: "success" })
    },
    onError: showError("Unable to unpin announcement"),
  })
}
