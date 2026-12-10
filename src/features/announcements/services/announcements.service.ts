import { PermissionDeniedError } from "@/lib/errors"
import { getFileExtension, slugifyFileName } from "@/lib/format"
import { getPageRange } from "@/lib/pagination"
import { getPublicUrl, uploadFile } from "@/lib/storage"
import { supabase } from "@/lib/supabase"

const ANNOUNCEMENT_FILES_FOLDER = "announcement"

export const ANNOUNCEMENTS_PAGE_SIZE = 10
export const COMMENTS_PAGE_SIZE = 10

/**
 * Shared select for the parish feed, group feeds and the detail view, so every
 * query keeps the same inferred row type. `pin` is a one-to-one left embed of
 * the general feed's pin slot and `group_pin` the same for the post's own group
 * feed. RLS only exposes active pins (group pins only to people who can see the
 * group), so each is null when unpinned or expired.
 */
const ANNOUNCEMENT_SELECT =
  "id, user_id, ministry_id, group_id, title, content, created_at, announcement_likes(count), comments(count), announcement_files(id,name,type,url,created_at), author:profiles(first_name,last_name,role,profile_picture_url), pin:general_announcement_pins(position,expires_at), group_pin:group_announcement_pins(position,expires_at)"

const COMMENT_SELECT =
  "id, content, created_at, edited, user_id, author:profiles(first_name,last_name,profile_picture_url)"

export function getAnnouncementFileUrl(path: string) {
  return getPublicUrl(path)
}

/**
 * The storage key has to be unique (`upsert: false`). Files in one batch upload
 * in parallel, so a timestamp alone can collide; the random suffix breaks ties.
 */
function buildStoragePath(file: File) {
  const base = slugifyFileName(file.name.replace(/\.[^/.]+$/, ""))
  const ext = getFileExtension(file.name) ?? "bin"
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  return `${ANNOUNCEMENT_FILES_FOLDER}/${base}-${unique}.${ext}`
}

async function uploadAnnouncementFiles(announcementId: string, files: File[]) {
  if (files.length === 0) return

  const rows = await Promise.all(
    files.map(async (file) => {
      const contentType = file.type || "application/octet-stream"
      const path = await uploadFile({
        path: buildStoragePath(file),
        file,
        contentType,
      })
      // The row keeps the human-readable name; only the object key is slugified.
      return {
        announcement_id: announcementId,
        name: file.name,
        type: contentType,
        url: path,
      }
    })
  )

  const { error } = await supabase.from("announcement_files").insert(rows)
  if (error) throw error
}

type CreateAnnouncementInput = {
  title: string
  content: string
  userId: string
  files: File[]
}

/**
 * Inserts the row, then uploads and links its files. Not transactional: a
 * failed upload leaves a text-only announcement behind.
 */
export async function createAnnouncement({
  title,
  content,
  userId,
  files,
}: CreateAnnouncementInput) {
  const { data, error } = await supabase
    .from("announcements")
    .insert({ title, content, user_id: userId, visibility: "public" })
    .select("id")
    .single()
  if (error) throw error

  await uploadAnnouncementFiles(data.id, files)
  return data
}

type CreateGroupAnnouncementInput = CreateAnnouncementInput & {
  groupId: string
  ministryId: string
}

/**
 * A group post carries both `group_id` and `ministry_id`. The ministry id is
 * load-bearing: the parish feed filters on `ministry_id is null`, so leaving it
 * out would leak the post to the whole parish. Group posts are `private`.
 */
export async function createGroupAnnouncement({
  title,
  content,
  userId,
  files,
  groupId,
  ministryId,
}: CreateGroupAnnouncementInput) {
  const { data, error } = await supabase
    .from("announcements")
    .insert({
      title,
      content,
      user_id: userId,
      group_id: groupId,
      ministry_id: ministryId,
      visibility: "private",
    })
    .select("id")
    .single()
  if (error) throw error

  await uploadAnnouncementFiles(data.id, files)
  return data
}

type UpdateAnnouncementInput = {
  id: string
  title: string
  content: string
  newFiles: File[]
  removedFileIds: string[]
}

/** Deleting a file row fires a trigger that removes its storage object. */
export async function updateAnnouncement({
  id,
  title,
  content,
  newFiles,
  removedFileIds,
}: UpdateAnnouncementInput) {
  const { data, error } = await supabase
    .from("announcements")
    .update({ title, content })
    .eq("id", id)
    .select("id")
  if (error) throw error
  if (data.length === 0)
    throw new PermissionDeniedError(
      "You don't have permission to edit this announcement."
    )

  if (removedFileIds.length > 0) {
    const { error: deleteError } = await supabase
      .from("announcement_files")
      .delete()
      .in("id", removedFileIds)
    if (deleteError) throw deleteError
  }

  await uploadAnnouncementFiles(id, newFiles)
  return { id }
}

export async function deleteAnnouncement(id: string) {
  const { data, error } = await supabase
    .from("announcements")
    .delete()
    .eq("id", id)
    .select("id")
  if (error) throw error
  if (data.length === 0)
    throw new PermissionDeniedError(
      "You don't have permission to delete this announcement."
    )
}

/**
 * The chronological part of the parish feed. Actively pinned posts are left
 * out (anti-join on `pin`) because they render above; once a pin is removed
 * or expires the post reappears at its original `created_at`.
 */
export async function getAnnouncements(page: number) {
  const { from, to } = getPageRange(page, ANNOUNCEMENTS_PAGE_SIZE)
  const { data, error } = await supabase
    .from("announcements")
    .select(ANNOUNCEMENT_SELECT)
    .is("ministry_id", null)
    .eq("visibility", "public")
    .is("pin", null)
    .order("created_at", { ascending: false })
    .order("created_at", {
      ascending: true,
      referencedTable: "announcement_files",
    })
    .range(from, to)

  if (error) throw error
  return data
}

/** The (at most two) actively pinned parish posts, Pin 1 first. */
export async function getPinnedAnnouncements() {
  const { data, error } = await supabase
    .from("announcements")
    .select(ANNOUNCEMENT_SELECT)
    .is("ministry_id", null)
    .eq("visibility", "public")
    .not("pin", "is", null)
    .order("created_at", {
      ascending: true,
      referencedTable: "announcement_files",
    })

  if (error) throw error
  return data.sort((a, b) => (a.pin?.position ?? 0) - (b.pin?.position ?? 0))
}

/**
 * The chronological part of one group's feed. Actively pinned posts are left
 * out (anti-join on `group_pin`) because they render above.
 */
export async function getGroupAnnouncements(groupId: string, page: number) {
  const { from, to } = getPageRange(page, ANNOUNCEMENTS_PAGE_SIZE)
  const { data, error } = await supabase
    .from("announcements")
    .select(ANNOUNCEMENT_SELECT)
    .eq("group_id", groupId)
    .eq("visibility", "private")
    .is("group_pin", null)
    .order("created_at", { ascending: false })
    .order("created_at", {
      ascending: true,
      referencedTable: "announcement_files",
    })
    .range(from, to)

  if (error) throw error
  return data
}

/** The (at most two) actively pinned posts in one group, Pin 1 first. */
export async function getPinnedGroupAnnouncements(groupId: string) {
  const { data, error } = await supabase
    .from("announcements")
    .select(ANNOUNCEMENT_SELECT)
    .eq("group_id", groupId)
    .eq("visibility", "private")
    .not("group_pin", "is", null)
    .order("created_at", {
      ascending: true,
      referencedTable: "announcement_files",
    })

  if (error) throw error
  return data.sort(
    (a, b) => (a.group_pin?.position ?? 0) - (b.group_pin?.position ?? 0)
  )
}

export async function getAnnouncement(id: string) {
  const { data, error } = await supabase
    .from("announcements")
    .select(ANNOUNCEMENT_SELECT)
    .eq("id", id)
    .order("created_at", {
      ascending: true,
      referencedTable: "announcement_files",
    })
    .single()

  if (error) throw error
  return data
}

// ---------------------------------------------------------------------------
// Pins: writes go through admin-only RPCs (the pin table has no write
// policies). They enforce the two-slot limit and swap positions atomically.
// ---------------------------------------------------------------------------

export type PinInput = {
  announcementId: string
  position: number
  /** ISO timestamp; null means the pin never expires. */
  expiresAt: string | null
}

export async function pinAnnouncement({
  announcementId,
  position,
  expiresAt,
}: PinInput) {
  const { error } = await supabase.rpc("pin_general_announcement", {
    p_announcement_id: announcementId,
    p_position: position,
    p_expires_at: expiresAt ?? undefined,
  })
  if (error) throw error
}

/** Choosing the slot held by the other pin swaps the two. */
export async function updateAnnouncementPin({
  announcementId,
  position,
  expiresAt,
}: PinInput) {
  const { error } = await supabase.rpc("update_general_announcement_pin", {
    p_announcement_id: announcementId,
    p_position: position,
    p_expires_at: expiresAt ?? undefined,
  })
  if (error) throw error
}

export async function unpinAnnouncement(announcementId: string) {
  const { error } = await supabase.rpc("unpin_general_announcement", {
    p_announcement_id: announcementId,
  })
  if (error) throw error
}

/**
 * Group pins go through their own RPCs, gated by the group's "Manage
 * announcements" switch. Each takes the group explicitly and checks it against
 * the post server-side, so a stale group fails instead of pinning elsewhere.
 */
export async function pinGroupAnnouncement({
  groupId,
  announcementId,
  position,
  expiresAt,
}: PinInput & { groupId: string }) {
  const { error } = await supabase.rpc("pin_group_announcement", {
    p_group_id: groupId,
    p_announcement_id: announcementId,
    p_position: position,
    p_expires_at: expiresAt ?? undefined,
  })
  if (error) throw error
}

/** Group counterpart of `updateAnnouncementPin`; never moves a pin between groups. */
export async function updateGroupAnnouncementPin({
  groupId,
  announcementId,
  position,
  expiresAt,
}: PinInput & { groupId: string }) {
  const { error } = await supabase.rpc("update_group_announcement_pin", {
    p_group_id: groupId,
    p_announcement_id: announcementId,
    p_position: position,
    p_expires_at: expiresAt ?? undefined,
  })
  if (error) throw error
}

export async function unpinGroupAnnouncement(
  groupId: string,
  announcementId: string
) {
  const { error } = await supabase.rpc("unpin_group_announcement", {
    p_group_id: groupId,
    p_announcement_id: announcementId,
  })
  if (error) throw error
}

// ---------------------------------------------------------------------------
// Likes
// ---------------------------------------------------------------------------

export async function getMyLikedAnnouncementIds(userId: string) {
  const { data, error } = await supabase
    .from("announcement_likes")
    .select("announcement_id")
    .eq("user_id", userId)

  if (error) throw error
  return data.map((row) => row.announcement_id)
}

export async function likeAnnouncement(announcementId: string, userId: string) {
  const { error } = await supabase
    .from("announcement_likes")
    .insert({ announcement_id: announcementId, user_id: userId })
  if (error) throw error
}

export async function unlikeAnnouncement(
  announcementId: string,
  userId: string
) {
  const { error } = await supabase
    .from("announcement_likes")
    .delete()
    .eq("announcement_id", announcementId)
    .eq("user_id", userId)
  if (error) throw error
}

export async function getAnnouncementLikers(announcementId: string) {
  const { data, error } = await supabase
    .from("announcement_likes")
    .select(
      "id, created_at, user:profiles(first_name,last_name,role,profile_picture_url)"
    )
    .eq("announcement_id", announcementId)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data
}

// ---------------------------------------------------------------------------
// Comments
// ---------------------------------------------------------------------------

export async function getComments(announcementId: string, page: number) {
  const { from, to } = getPageRange(page, COMMENTS_PAGE_SIZE)
  const { data, error } = await supabase
    .from("comments")
    .select(COMMENT_SELECT)
    .eq("announcement_id", announcementId)
    .order("created_at", { ascending: false })
    .range(from, to)

  if (error) throw error
  return data
}

export async function createComment(
  announcementId: string,
  userId: string,
  content: string
) {
  const { data, error } = await supabase
    .from("comments")
    .insert({ announcement_id: announcementId, user_id: userId, content })
    .select(COMMENT_SELECT)
    .single()

  if (error) throw error
  return data
}

/** Allowed for the author or a comment moderator (`comments_update` policy). */
export async function updateComment(commentId: string, content: string) {
  const { data, error } = await supabase
    .from("comments")
    .update({ content, edited: true })
    .eq("id", commentId)
    .select("id")
  if (error) throw error
  if (data.length === 0)
    throw new PermissionDeniedError("You can't edit this comment.")
}

export async function deleteComment(commentId: string) {
  const { data, error } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId)
    .select("id")
  if (error) throw error
  if (data.length === 0)
    throw new PermissionDeniedError("You can't delete this comment.")
}
