import type { ImageSelection } from "@/features/ministries/types/ministry.types"
import { PermissionDeniedError } from "@/lib/errors"
import { getFileExtension, slugifyFileName } from "@/lib/format"
import { uploadFile } from "@/lib/storage"
import { supabase } from "@/lib/supabase"

// `groups(count)` is PostgREST's embedded aggregate: it arrives as `[{ count }]`.
// RLS decides which groups count, so non-managers only count their own.
const MINISTRY_SELECT =
  "id, ministry_name, ministry_description, image_url, groups(count)"

const PROFILE_SELECT =
  "id, first_name, last_name, profile_picture_url, role, mobile_number"

const IMAGE_FOLDER = "ministry_images"

/**
 * Resolves the picked image to the bucket-relative path stored in
 * `image_url`: stock defaults and existing images already have one, an upload
 * is stored first.
 */
async function resolveImagePath(image: ImageSelection) {
  if (image.kind === "path") return image.path

  const base = slugifyFileName(image.file.name.replace(/\.[^/.]+$/, ""))
  const ext = getFileExtension(image.file.name) ?? "jpg"
  return uploadFile({
    path: `${IMAGE_FOLDER}/${base}-${Date.now()}.${ext}`,
    file: image.file,
    contentType: image.file.type || undefined,
  })
}

/** Throws when RLS filtered out every row of an update or delete. */
function assertAffected(rows: unknown[] | null, message: string) {
  if (!rows || rows.length === 0) throw new PermissionDeniedError(message)
}

// ---------------------------------------------------------------------------
// Ministries
// ---------------------------------------------------------------------------

/** Every ministry, for holders of "Create and manage ministries". */
export async function getAllMinistries() {
  const { data, error } = await supabase
    .from("ministries")
    .select(MINISTRY_SELECT)
    .order("ministry_name")

  if (error) throw error
  return data
}

/** One ministry, for the overview pane. Null when it's gone or hidden by RLS. */
export async function getMinistry(ministryId: string) {
  const { data, error } = await supabase
    .from("ministries")
    .select(MINISTRY_SELECT)
    .eq("id", ministryId)
    .maybeSingle()

  if (error) throw error
  return data
}

/**
 * Ministries the user coordinates. Coordination lives in its own table: the
 * profile role is global and can't say *which* ministries someone runs.
 */
export async function getCoordinatedMinistries(userId: string) {
  const { data, error } = await supabase
    .from("ministry_coordinators")
    .select(`ministry:ministries(${MINISTRY_SELECT})`)
    .eq("coordinator_id", userId)

  if (error) throw error
  return data
}

/**
 * Ministries the user belongs to through at least one group. One row per
 * membership, so the caller de-duplicates by ministry.
 */
export async function getJoinedMinistries(userId: string) {
  const { data, error } = await supabase
    .from("group_members")
    .select(`group:groups(ministry:ministries(${MINISTRY_SELECT}))`)
    .eq("user_id", userId)

  if (error) throw error
  return data
}

type MinistryFields = {
  name: string
  description: string
  image: ImageSelection
}

/**
 * Creates the ministry, then assigns its coordinators. Not transactional: if
 * the coordinator insert fails the ministry still exists.
 */
export async function createMinistry({
  name,
  description,
  image,
  coordinatorIds,
  assignerId,
}: MinistryFields & { coordinatorIds: string[]; assignerId: string }) {
  const image_url = await resolveImagePath(image)

  const { data, error } = await supabase
    .from("ministries")
    .insert({
      ministry_name: name,
      ministry_description: description || null,
      image_url,
    })
    .select("id")
    .single()
  if (error) throw error

  await addCoordinators(data.id, coordinatorIds, assignerId)
  return data
}

/**
 * Updates name, description and image, then reconciles coordinators. Not
 * transactional: a later step failing leaves earlier ones applied.
 */
export async function updateMinistry({
  ministryId,
  name,
  description,
  image,
  addCoordinatorIds,
  removeCoordinatorIds,
  assignerId,
}: MinistryFields & {
  ministryId: string
  addCoordinatorIds: string[]
  removeCoordinatorIds: string[]
  assignerId: string
}) {
  const image_url = await resolveImagePath(image)

  const { data, error } = await supabase
    .from("ministries")
    .update({
      ministry_name: name,
      ministry_description: description || null,
      image_url,
    })
    .eq("id", ministryId)
    .select("id")
  if (error) throw error
  assertAffected(data, "You don't have permission to edit this ministry.")

  await addCoordinators(ministryId, addCoordinatorIds, assignerId)

  if (removeCoordinatorIds.length > 0) {
    const { error: removeError } = await supabase
      .from("ministry_coordinators")
      .delete()
      .eq("ministry_id", ministryId)
      .in("coordinator_id", removeCoordinatorIds)
    if (removeError) throw removeError
  }
}

async function addCoordinators(
  ministryId: string,
  coordinatorIds: string[],
  assignerId: string
) {
  if (coordinatorIds.length === 0) return

  const { error } = await supabase.from("ministry_coordinators").insert(
    coordinatorIds.map((coordinator_id) => ({
      ministry_id: ministryId,
      coordinator_id,
      assigner_id: assignerId,
    }))
  )
  if (error) throw error
}

/** Adds coordinators to a ministry ("Create and manage ministries" only). */
export async function addMinistryCoordinators({
  ministryId,
  coordinatorIds,
  assignerId,
}: {
  ministryId: string
  coordinatorIds: string[]
  assignerId: string
}) {
  await addCoordinators(ministryId, coordinatorIds, assignerId)
}

export async function removeMinistryCoordinator({
  ministryId,
  coordinatorId,
}: {
  ministryId: string
  coordinatorId: string
}) {
  const { data, error } = await supabase
    .from("ministry_coordinators")
    .delete()
    .eq("ministry_id", ministryId)
    .eq("coordinator_id", coordinatorId)
    .select("coordinator_id")
  if (error) throw error
  assertAffected(
    data,
    "You don't have permission to change this ministry's coordinators."
  )
}

/** Cascades to its groups, memberships, coordinators and forms. */
export async function deleteMinistry(ministryId: string) {
  const { data, error } = await supabase
    .from("ministries")
    .delete()
    .eq("id", ministryId)
    .select("id")
  if (error) throw error
  assertAffected(data, "You don't have permission to delete this ministry.")
}

/** The ministry's coordinators, shaped like the candidates so forms can prefill. */
export async function getMinistryCoordinators(ministryId: string) {
  const { data, error } = await supabase
    .from("ministry_coordinators")
    .select(`coordinator:profiles!coordinator_id(${PROFILE_SELECT})`)
    .eq("ministry_id", ministryId)

  if (error) throw error
  return data
    .map((row) => row.coordinator)
    .filter((coordinator) => coordinator !== null)
}

/** People who can be made coordinators: admin and coordinator accounts. */
export async function getCoordinatorCandidates() {
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_SELECT)
    .in("role", ["admin", "coordinator"])
    .order("first_name")
    .order("last_name")

  if (error) throw error
  return data
}

// ---------------------------------------------------------------------------
// Groups
// ---------------------------------------------------------------------------

/** Groups of one ministry the user can see, with member counts. */
export async function getMinistryGroups(ministryId: string) {
  const { data, error } = await supabase
    .from("groups")
    .select(
      "id, name, description, image_url, memberCount:group_members(count)"
    )
    .eq("ministry_id", ministryId)
    .order("name")

  if (error) throw error
  return data
}

/** One group with its ministry, so a deep link can render the detail pane. */
export async function getGroup(groupId: string) {
  const { data, error } = await supabase
    .from("groups")
    .select(
      "id, name, description, image_url, ministry_id, ministry:ministries(id, ministry_name, image_url)"
    )
    .eq("id", groupId)
    .maybeSingle()

  if (error) throw error
  return data
}

type GroupFields = {
  name: string
  description: string
  image: ImageSelection
}

/**
 * Creates the group, then adds its first members. Not transactional: if the
 * member insert fails the group still exists.
 */
export async function createGroup({
  ministryId,
  name,
  description,
  image,
  memberIds,
  createdBy,
}: GroupFields & {
  ministryId: string
  memberIds: string[]
  createdBy: string
}) {
  const image_url = await resolveImagePath(image)

  const { data, error } = await supabase
    .from("groups")
    .insert({
      ministry_id: ministryId,
      name,
      description: description || null,
      image_url,
      created_by: createdBy,
    })
    .select("id")
    .single()
  if (error) throw error

  await addGroupMembers({ groupId: data.id, userIds: memberIds })
  return data
}

export async function updateGroup({
  groupId,
  name,
  description,
  image,
}: GroupFields & { groupId: string }) {
  const image_url = await resolveImagePath(image)

  const { data, error } = await supabase
    .from("groups")
    .update({ name, description: description || null, image_url })
    .eq("id", groupId)
    .select("id")
  if (error) throw error
  assertAffected(data, "You don't have permission to edit this group.")
}

/**
 * Memberships, pins and form sharing cascade, but `announcements.group_id` has
 * no delete action, so the group's posts are removed first (their files go with
 * them via trigger). Not transactional: if the group delete then fails, the
 * posts are already gone.
 */
export async function deleteGroup(groupId: string) {
  const { error: postsError } = await supabase
    .from("announcements")
    .delete()
    .eq("group_id", groupId)
  if (postsError) throw postsError

  const { data, error } = await supabase
    .from("groups")
    .delete()
    .eq("id", groupId)
    .select("id")
  if (error?.code === "23503") {
    throw new Error(
      "This group still has records linked to it, so it can't be deleted."
    )
  }
  if (error) throw error
  assertAffected(data, "You don't have permission to delete this group.")
}

// ---------------------------------------------------------------------------
// Members and their group permissions
// ---------------------------------------------------------------------------

export async function getGroupMembers(groupId: string) {
  const { data, error } = await supabase
    .from("group_members")
    .select(
      "id, joined_at, can_post_announcements, can_manage_announcements, can_moderate_comments, can_manage_forms, can_manage_members, user:profiles(id, first_name, last_name, profile_picture_url, role)"
    )
    .eq("group_id", groupId)
    .order("user(first_name)")
    .order("user(last_name)")

  if (error) throw error
  return data
}

/**
 * Everyone who can join a group of this ministry: every profile except the
 * ministry's coordinators, who already run all of its groups.
 */
export async function getGroupMemberCandidates(ministryId: string) {
  const { data: coordinatorRows, error: coordinatorError } = await supabase
    .from("ministry_coordinators")
    .select("coordinator_id")
    .eq("ministry_id", ministryId)
  if (coordinatorError) throw coordinatorError

  let query = supabase
    .from("profiles")
    .select(PROFILE_SELECT)
    .order("first_name")
    .order("last_name")

  const coordinatorIds = coordinatorRows.map((row) => row.coordinator_id)
  if (coordinatorIds.length > 0) {
    query = query.not("id", "in", `(${coordinatorIds.join(",")})`)
  }

  const { data, error } = await query
  if (error) throw error
  return data
}

/** New members start with every group permission off. */
export async function addGroupMembers({
  groupId,
  userIds,
}: {
  groupId: string
  userIds: string[]
}) {
  if (userIds.length === 0) return

  const { error } = await supabase
    .from("group_members")
    .insert(userIds.map((user_id) => ({ group_id: groupId, user_id })))
  if (error) throw error
}

/**
 * Members with "Add or remove members" can't remove someone who holds
 * permissions: RLS filters that row out, so zero deleted rows means refused.
 */
export async function removeGroupMember(memberId: string) {
  const { data, error } = await supabase
    .from("group_members")
    .delete()
    .eq("id", memberId)
    .select("id")
  if (error) throw error
  assertAffected(
    data,
    "Only coordinators can remove members who have permissions."
  )
}

/**
 * What the signed-in user may do in each group of a ministry they can see.
 * Coordinators and holders of "Create and manage ministries" get every
 * permission in every group; members get the switches on their membership.
 */
export async function getMyGroupPermissions(ministryId: string) {
  const { data, error } = await supabase.rpc("get_my_group_permissions", {
    p_ministry_id: ministryId,
  })
  if (error) throw error
  return data
}

export type GroupMemberPermissionValues = {
  can_post_announcements: boolean
  can_manage_announcements: boolean
  can_moderate_comments: boolean
  can_manage_forms: boolean
  can_manage_members: boolean
}

/**
 * Sets one member's switches (coordinators only). The RPC logs each change and
 * notifies the member.
 */
export async function setGroupMemberPermissions({
  memberId,
  permissions,
}: {
  memberId: string
  permissions: GroupMemberPermissionValues
}) {
  const { error } = await supabase.rpc("set_group_member_permissions", {
    p_member_id: memberId,
    p_post_announcements: permissions.can_post_announcements,
    p_manage_announcements: permissions.can_manage_announcements,
    p_moderate_comments: permissions.can_moderate_comments,
    p_manage_forms: permissions.can_manage_forms,
    p_manage_members: permissions.can_manage_members,
  })
  if (error) throw error
}
