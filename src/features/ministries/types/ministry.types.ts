import type {
  GroupMemberPermissionValues,
  getAllMinistries,
  getCoordinatorCandidates,
  getGroup,
  getGroupMembers,
  getMinistryGroups,
  getMyGroupPermissions,
} from "@/features/ministries/services/ministries.service"

// Derived from what the queries return, so they follow the select strings.
export type Ministry = Awaited<ReturnType<typeof getAllMinistries>>[number]

export type MinistryGroup = Awaited<
  ReturnType<typeof getMinistryGroups>
>[number]

export type GroupDetail = NonNullable<Awaited<ReturnType<typeof getGroup>>>

export type GroupMember = Awaited<ReturnType<typeof getGroupMembers>>[number]

/** A profile offered in the coordinator and member pickers. */
export type PersonOption = Awaited<
  ReturnType<typeof getCoordinatorCandidates>
>[number]

/** The signed-in user's permissions in one group, from `get_my_group_permissions`. */
export type MyGroupPermissions = Awaited<
  ReturnType<typeof getMyGroupPermissions>
>[number]

/** A group permission as the server names it, e.g. `post_announcements`. */
export type GroupPermissionKey = Exclude<keyof MyGroupPermissions, "group_id">

export type GroupPermissionColumn = keyof GroupMemberPermissionValues

export type { GroupMemberPermissionValues }

/**
 * The image chosen in a ministry or group form: a stored path (a stock default
 * or the current image, null for none) or a new file uploaded on save.
 */
export type ImageSelection =
  { kind: "path"; path: string | null } | { kind: "upload"; file: File }
