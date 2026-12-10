import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { useAnnouncementScope } from "@/features/announcements/context/announcement-scope"
import {
  announcementKeys,
  likeKeys,
} from "@/features/announcements/hooks/announcement-keys"
import {
  ANNOUNCEMENTS_PAGE_SIZE,
  createAnnouncement,
  createGroupAnnouncement,
  deleteAnnouncement,
  getAnnouncement,
  getAnnouncements,
  getGroupAnnouncements,
  getPinnedAnnouncements,
  getPinnedGroupAnnouncements,
  pinAnnouncement,
  pinGroupAnnouncement,
  unpinAnnouncement,
  unpinGroupAnnouncement,
  updateAnnouncement,
  updateAnnouncementPin,
  updateGroupAnnouncementPin,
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

export function useGroupAnnouncementsFeed(groupId: string) {
  return useInfiniteQuery({
    queryKey: announcementKeys.groupFeed(groupId),
    queryFn: ({ pageParam }) => getGroupAnnouncements(groupId, pageParam),
    initialPageParam: 0,
    getNextPageParam: getNextPageParam(ANNOUNCEMENTS_PAGE_SIZE),
  })
}

/** The pinned posts of the feed in scope: the parish's or the group's. */
export function usePinnedAnnouncements() {
  const scope = useAnnouncementScope()
  const groupId = scope.kind === "group" ? scope.groupId : null

  return useQuery({
    queryKey: groupId
      ? announcementKeys.groupPinned(groupId)
      : announcementKeys.pinned(),
    queryFn: () =>
      groupId ? getPinnedGroupAnnouncements(groupId) : getPinnedAnnouncements(),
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

/** Posts to the feed in scope: the parish, or the group the provider names. */
export function useCreateAnnouncement() {
  const { user } = useAuth()
  const scope = useAnnouncementScope()
  const invalidate = useInvalidateAnnouncements()

  return useMutation({
    mutationFn: ({ title, content, newFiles }: AnnouncementFormValues) => {
      const input = { title, content, files: newFiles, userId: user!.id }
      return scope.kind === "group"
        ? createGroupAnnouncement({
            ...input,
            groupId: scope.groupId,
            ministryId: scope.ministryId,
          })
        : createAnnouncement(input)
    },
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
      await queryClient.invalidateQueries({ queryKey: announcementKeys.all })
      toast.add({ title: "Announcement deleted", type: "success" })
    },
    onError: showError("Unable to delete announcement"),
  })
}

export function usePinAnnouncement() {
  const scope = useAnnouncementScope()
  const invalidate = useInvalidateAnnouncements()

  return useMutation({
    mutationFn: ({ isPinned, ...input }: PinInput & { isPinned: boolean }) => {
      if (scope.kind === "group") {
        const groupInput = { ...input, groupId: scope.groupId }
        return isPinned
          ? updateGroupAnnouncementPin(groupInput)
          : pinGroupAnnouncement(groupInput)
      }
      return isPinned ? updateAnnouncementPin(input) : pinAnnouncement(input)
    },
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
  const scope = useAnnouncementScope()
  const invalidate = useInvalidateAnnouncements()

  return useMutation({
    mutationFn: (announcementId: string) =>
      scope.kind === "group"
        ? unpinGroupAnnouncement(scope.groupId, announcementId)
        : unpinAnnouncement(announcementId),
    onSuccess: async () => {
      await invalidate()
      toast.add({ title: "Announcement unpinned", type: "success" })
    },
    onError: showError("Unable to unpin announcement"),
  })
}
