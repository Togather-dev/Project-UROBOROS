import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { announcementKeys } from "@/features/announcements/hooks/announcement-keys"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { ministryKeys } from "@/features/ministries/hooks/ministries-keys"
import {
  addGroupMembers,
  createGroup,
  deleteGroup,
  getGroup,
  getGroupMemberCandidates,
  getGroupMembers,
  getMinistryGroups,
  removeGroupMember,
  setGroupMemberPermissions,
  updateGroup,
} from "@/features/ministries/services/ministries.service"
import { getErrorMessage } from "@/lib/errors"

function showError(title: string) {
  return (error: unknown) =>
    toast.add({ title, description: getErrorMessage(error), type: "error" })
}

/** Groups of a ministry; only fetched once its row is expanded. */
export function useMinistryGroups(ministryId: string, enabled = true) {
  return useQuery({
    queryKey: ministryKeys.ministryGroups(ministryId),
    queryFn: () => getMinistryGroups(ministryId),
    enabled: enabled && Boolean(ministryId),
  })
}

export function useGroup(groupId: string | null) {
  return useQuery({
    queryKey: ministryKeys.group(groupId ?? ""),
    queryFn: () => getGroup(groupId!),
    enabled: Boolean(groupId),
  })
}

export function useGroupMembers(groupId: string) {
  return useQuery({
    queryKey: ministryKeys.groupMembers(groupId),
    queryFn: () => getGroupMembers(groupId),
    enabled: Boolean(groupId),
  })
}

export function useGroupMemberCandidates(ministryId: string, enabled = true) {
  return useQuery({
    queryKey: ministryKeys.memberCandidates(ministryId),
    queryFn: () => getGroupMemberCandidates(ministryId),
    enabled: enabled && Boolean(ministryId),
  })
}

/**
 * Creating or deleting a group changes the ministry cards' group counts, so
 * these refresh every ministry query, not only the group ones.
 */
function useInvalidateMinistries() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: ministryKeys.all })
}

function useInvalidateGroups() {
  const queryClient = useQueryClient()
  return () =>
    queryClient.invalidateQueries({ queryKey: ministryKeys.groups() })
}

export function useCreateGroup() {
  const { user } = useAuth()
  const invalidate = useInvalidateMinistries()

  return useMutation({
    mutationFn: (input: Omit<Parameters<typeof createGroup>[0], "createdBy">) =>
      createGroup({ ...input, createdBy: user!.id }),
    onSuccess: () => toast.add({ title: "Group created", type: "success" }),
    onError: showError("Unable to create group"),
    onSettled: invalidate,
  })
}

export function useUpdateGroup() {
  const invalidate = useInvalidateGroups()

  return useMutation({
    mutationFn: updateGroup,
    onSuccess: () => toast.add({ title: "Group updated", type: "success" }),
    onError: showError("Unable to update group"),
    onSettled: invalidate,
  })
}

export function useDeleteGroup() {
  const queryClient = useQueryClient()
  const invalidate = useInvalidateMinistries()

  return useMutation({
    mutationFn: deleteGroup,
    onSuccess: async () => {
      await invalidate()
      await queryClient.invalidateQueries({ queryKey: announcementKeys.all })
      toast.add({ title: "Group deleted", type: "success" })
    },
    onError: showError("Unable to delete group"),
  })
}

export function useAddGroupMembers() {
  const invalidate = useInvalidateGroups()

  return useMutation({
    mutationFn: addGroupMembers,
    onSuccess: async (_data, { userIds }) => {
      await invalidate()
      toast.add({
        title: userIds.length === 1 ? "Member added" : "Members added",
        type: "success",
      })
    },
    onError: showError("Unable to add members"),
  })
}

export function useRemoveGroupMember() {
  const invalidate = useInvalidateGroups()

  return useMutation({
    mutationFn: removeGroupMember,
    onSuccess: async () => {
      await invalidate()
      toast.add({ title: "Member removed", type: "success" })
    },
    onError: showError("Unable to remove member"),
  })
}

export function useSetGroupMemberPermissions() {
  const invalidate = useInvalidateGroups()

  return useMutation({
    mutationFn: setGroupMemberPermissions,
    onSuccess: async () => {
      await invalidate()
      toast.add({ title: "Permissions saved", type: "success" })
    },
    onError: showError("Unable to save permissions"),
  })
}
