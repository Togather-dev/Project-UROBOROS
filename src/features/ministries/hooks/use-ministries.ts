import { useMemo } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { announcementKeys } from "@/features/announcements/hooks/announcement-keys"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { dashboardKeys } from "@/features/dashboard/hooks/dashboard-keys"
import { ministryKeys } from "@/features/ministries/hooks/ministries-keys"
import { useCoordinatedMinistries } from "@/features/ministries/hooks/use-ministry-access"
import {
  addMinistryCoordinators,
  createMinistry,
  deleteMinistry,
  getAllMinistries,
  getCoordinatorCandidates,
  getJoinedMinistries,
  getMinistry,
  getMinistryCoordinators,
  removeMinistryCoordinator,
  updateMinistry,
} from "@/features/ministries/services/ministries.service"
import type { Ministry } from "@/features/ministries/types/ministry.types"
import { PERMISSIONS } from "@/features/permissions/constants"
import { useMyPermissions } from "@/features/permissions/hooks/use-permissions"
import { getErrorMessage } from "@/lib/errors"

function showError(title: string) {
  return (error: unknown) =>
    toast.add({ title, description: getErrorMessage(error), type: "error" })
}

/**
 * Both sections of the list. Holders of "Create and manage ministries" get
 * every ministry on top; everyone else the ones they coordinate. "Joined"
 * comes from group membership.
 */
export function useMinistrySections() {
  const { user } = useAuth()
  const userId = user?.id

  const permissions = useMyPermissions()
  const permissionsKnown = Boolean(permissions.data)
  const canSeeAll = permissions.data?.has(PERMISSIONS.manageMinistries) ?? false

  const coordinatedQuery = useCoordinatedMinistries(
    permissionsKnown && !canSeeAll
  )
  const allQuery = useQuery({
    queryKey: ministryKeys.allMinistries(),
    queryFn: getAllMinistries,
    enabled: Boolean(userId) && permissionsKnown && canSeeAll,
  })
  const joinedQuery = useQuery({
    queryKey: ministryKeys.joined(userId),
    queryFn: () => getJoinedMinistries(userId!),
    enabled: Boolean(userId),
  })

  // Exactly one of these runs once permissions are known; reading state through
  // it avoids a disabled query's permanent "pending".
  const topQuery = canSeeAll ? allQuery : coordinatedQuery

  const top = useMemo<Ministry[]>(
    () =>
      canSeeAll
        ? (allQuery.data ?? [])
        : (coordinatedQuery.data ?? [])
            .map((row) => row.ministry)
            .filter((ministry) => ministry !== null),
    [canSeeAll, allQuery.data, coordinatedQuery.data]
  )

  const joined = useMemo(() => {
    const byId = new Map<string, Ministry>()
    for (const row of joinedQuery.data ?? []) {
      const ministry = row.group?.ministry
      if (ministry) byId.set(ministry.id, ministry)
    }
    const all = [...byId.values()].sort((a, b) =>
      a.ministry_name.localeCompare(b.ministry_name)
    )
    // "All Ministries" is a different idea from "ones you coordinate", so a
    // ministry may appear in both; otherwise don't repeat it.
    if (canSeeAll) return all
    const topIds = new Set(top.map((ministry) => ministry.id))
    return all.filter((ministry) => !topIds.has(ministry.id))
  }, [joinedQuery.data, top, canSeeAll])

  return {
    top,
    joined,
    canSeeAll,
    // The top query only starts once permissions load, so it can't count as
    // pending before then (or forever, if the permissions request fails).
    isPending:
      permissions.isPending ||
      (permissionsKnown && topQuery.isPending) ||
      joinedQuery.isPending,
    error: permissions.error ?? topQuery.error ?? joinedQuery.error,
    refetch: () => {
      void topQuery.refetch()
      void joinedQuery.refetch()
    },
  }
}

export function useMinistry(ministryId: string | null) {
  return useQuery({
    queryKey: ministryKeys.ministry(ministryId ?? ""),
    queryFn: () => getMinistry(ministryId!),
    enabled: Boolean(ministryId),
  })
}

export function useMinistryCoordinators(ministryId: string, enabled = true) {
  return useQuery({
    queryKey: ministryKeys.coordinators(ministryId),
    queryFn: () => getMinistryCoordinators(ministryId),
    enabled: enabled && Boolean(ministryId),
  })
}

export function useCoordinatorCandidates(enabled = true) {
  return useQuery({
    queryKey: ministryKeys.coordinatorCandidates(),
    queryFn: getCoordinatorCandidates,
    enabled,
  })
}

/**
 * Refreshes every ministry query: lists, counts, coordinators, groups. The
 * dashboard lists ministries without a coordinator, so it is refreshed too.
 */
function useInvalidateMinistries() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ministryKeys.all }),
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
    ])
}

export function useCreateMinistry() {
  const { user } = useAuth()
  const invalidate = useInvalidateMinistries()

  return useMutation({
    mutationFn: (
      input: Omit<Parameters<typeof createMinistry>[0], "assignerId">
    ) => createMinistry({ ...input, assignerId: user!.id }),
    onSuccess: () => toast.add({ title: "Ministry created", type: "success" }),
    onError: showError("Unable to create ministry"),
    // Not transactional: refresh even on failure, the row may exist.
    onSettled: invalidate,
  })
}

export function useUpdateMinistry() {
  const { user } = useAuth()
  const invalidate = useInvalidateMinistries()

  return useMutation({
    mutationFn: (
      input: Omit<Parameters<typeof updateMinistry>[0], "assignerId">
    ) => updateMinistry({ ...input, assignerId: user!.id }),
    onSuccess: () => toast.add({ title: "Ministry updated", type: "success" }),
    onError: showError("Unable to update ministry"),
    onSettled: invalidate,
  })
}

export function useDeleteMinistry() {
  const queryClient = useQueryClient()
  const invalidate = useInvalidateMinistries()

  return useMutation({
    mutationFn: deleteMinistry,
    onSuccess: async () => {
      await invalidate()
      // Its group posts went with it.
      await queryClient.invalidateQueries({ queryKey: announcementKeys.all })
      toast.add({ title: "Ministry deleted", type: "success" })
    },
    onError: showError("Unable to delete ministry"),
  })
}

export function useAddMinistryCoordinators() {
  const { user } = useAuth()
  const invalidate = useInvalidateMinistries()

  return useMutation({
    mutationFn: (
      input: Omit<Parameters<typeof addMinistryCoordinators>[0], "assignerId">
    ) => addMinistryCoordinators({ ...input, assignerId: user!.id }),
    onSuccess: (_, { coordinatorIds }) =>
      toast.add({
        title:
          coordinatorIds.length > 1
            ? "Coordinators added"
            : "Coordinator added",
        type: "success",
      }),
    onError: showError("Unable to add coordinators"),
    // Also refreshes group-member candidates, which leave coordinators out.
    onSettled: invalidate,
  })
}

export function useRemoveMinistryCoordinator() {
  const invalidate = useInvalidateMinistries()

  return useMutation({
    mutationFn: removeMinistryCoordinator,
    onSuccess: () =>
      toast.add({ title: "Coordinator removed", type: "success" }),
    onError: showError("Unable to remove coordinator"),
    onSettled: invalidate,
  })
}
