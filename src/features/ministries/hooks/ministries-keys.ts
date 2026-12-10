export const ministryKeys = {
  all: ["ministries"] as const,
  lists: () => [...ministryKeys.all, "list"] as const,
  allMinistries: () => [...ministryKeys.lists(), "all"] as const,
  coordinated: (userId: string | undefined) =>
    [...ministryKeys.lists(), "coordinated", userId] as const,
  joined: (userId: string | undefined) =>
    [...ministryKeys.lists(), "joined", userId] as const,
  ministry: (ministryId: string) =>
    [...ministryKeys.all, "detail", ministryId] as const,
  coordinators: (ministryId: string) =>
    [...ministryKeys.all, "coordinators", ministryId] as const,
  coordinatorCandidates: () =>
    [...ministryKeys.all, "coordinator-candidates"] as const,
  memberCandidates: (ministryId: string) =>
    [...ministryKeys.all, "member-candidates", ministryId] as const,
  // Everything group-related sits under "groups", so one invalidation after a
  // membership change also refreshes counts, rosters and my permissions.
  groups: () => [...ministryKeys.all, "groups"] as const,
  ministryGroups: (ministryId: string) =>
    [...ministryKeys.groups(), "ministry", ministryId] as const,
  group: (groupId: string) =>
    [...ministryKeys.groups(), "detail", groupId] as const,
  groupMembers: (groupId: string) =>
    [...ministryKeys.groups(), "members", groupId] as const,
  myGroupPermissions: (ministryId: string, userId: string | undefined) =>
    [...ministryKeys.groups(), "my-permissions", ministryId, userId] as const,
}
