import type {
  GroupMemberPermissionValues,
  GroupPermissionColumn,
  GroupPermissionKey,
  MyGroupPermissions,
} from "@/features/ministries/types/ministry.types"
import { getPublicUrl } from "@/lib/storage"

/**
 * Stock artwork offered before someone uploads their own (shared with the
 * mobile app). `path` is what's stored in `image_url`.
 */
export const DEFAULT_MINISTRY_IMAGES = [1, 2, 3].map((n) => {
  const path = `ministry_images/DEFAULT_IMAGE_MINISTRY-${n}.png`
  return { path, url: getPublicUrl(path) }
})

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]

/** Why a picked image can't be used, or null when it's fine. */
export function imageFileError(file: File) {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type))
    return "Choose a JPG, PNG or WebP image."
  if (file.size > MAX_IMAGE_SIZE_BYTES) return "Images must be 5 MB or smaller."
  return null
}

/** `[{ count }]` embeds -> number. */
export function embeddedCount(embed: { count: number }[] | null | undefined) {
  return embed?.[0]?.count ?? 0
}

export const plural = (count: number, word: string) =>
  `${count} ${count === 1 ? word : `${word}s`}`

/**
 * The five per-member group permissions, in display order. `column` is the
 * switch on the membership row; `key` is the same permission as
 * `get_my_group_permissions` names it.
 */
export const GROUP_PERMISSIONS: readonly {
  column: GroupPermissionColumn
  key: GroupPermissionKey
  name: string
  /** Chip label in the members list. */
  short: string
  description: (groupName: string) => string
}[] = [
  {
    column: "can_post_announcements",
    key: "post_announcements",
    name: "Post announcements",
    short: "Post",
    description: (groupName) => `Post announcements to ${groupName}.`,
  },
  {
    column: "can_manage_announcements",
    key: "manage_announcements",
    name: "Manage announcements",
    short: "Manage posts",
    description: () => "Edit, delete and pin other members' posts.",
  },
  {
    column: "can_moderate_comments",
    key: "moderate_comments",
    name: "Moderate comments",
    short: "Moderate",
    description: () => "Edit or remove anyone's comments.",
  },
  {
    column: "can_manage_forms",
    key: "manage_forms",
    name: "Manage forms",
    short: "Forms",
    description: (groupName) =>
      `Create and edit forms shared only with ${groupName}, and view their responses.`,
  },
  {
    column: "can_manage_members",
    key: "manage_members",
    name: "Add or remove members",
    short: "Members",
    description: (groupName) =>
      `Add people to ${groupName} and remove members without permissions.`,
  },
]

export function toPermissionValues(
  member: GroupMemberPermissionValues
): GroupMemberPermissionValues {
  return {
    can_post_announcements: member.can_post_announcements,
    can_manage_announcements: member.can_manage_announcements,
    can_moderate_comments: member.can_moderate_comments,
    can_manage_forms: member.can_manage_forms,
    can_manage_members: member.can_manage_members,
  }
}

/** How many of the five group permissions a member holds. */
export function grantCount(member: GroupMemberPermissionValues) {
  return GROUP_PERMISSIONS.filter(({ column }) => member[column]).length
}

/** Every permission off: what the UI assumes until the real ones load. */
export const NO_GROUP_PERMISSIONS: Omit<MyGroupPermissions, "group_id"> = {
  post_announcements: false,
  manage_announcements: false,
  moderate_comments: false,
  manage_forms: false,
  manage_members: false,
}
