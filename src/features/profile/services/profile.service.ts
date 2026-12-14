import { PermissionDeniedError } from "@/lib/errors"
import { removeFiles, STORAGE_BUCKET, uploadFile } from "@/lib/storage"
import { supabase } from "@/lib/supabase"

const PROFILE_PICTURE_FOLDER = "profile_picture"

export type UpdateCurrentUserInput = {
  userId: string
  firstName: string
  lastName: string
  mobileNumber: string
  /** Current stored picture; deleted when it changes, if it lives in our bucket. */
  currentPicture: string | null
  /** Replacement image, already resized; null when unchanged or removing. */
  picture: Blob | null
  removePicture: boolean
}

/**
 * Saves the Edit Profile form, as v2 does: replaces or removes the picture in
 * storage, then updates `profiles`, `users` (other features still read names
 * and avatars from it) and the linked `parents` row, so Family stays in step.
 */
export async function updateCurrentUser({
  userId,
  firstName,
  lastName,
  mobileNumber,
  currentPicture,
  picture,
  removePicture,
}: UpdateCurrentUserInput) {
  const pictureChanged = Boolean(picture) || removePicture

  let newPath: string | null = null
  if (picture) {
    newPath = await uploadFile({
      path: `${PROFILE_PICTURE_FOLDER}/${userId}-${Date.now()}.jpg`,
      file: picture,
      contentType: "image/jpeg",
    })
  }

  // Store the bare path; avatars build the public URL when they render.
  const payload = {
    first_name: firstName,
    last_name: lastName,
    mobile_number: mobileNumber,
    ...(pictureChanged ? { profile_picture_url: newPath } : {}),
  }

  const { data, error: profileError } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", userId)
    .select("id")
  if (profileError) throw profileError
  if (data.length === 0) throw new PermissionDeniedError()

  const { error: userError } = await supabase
    .from("users")
    .update(payload)
    .eq("id", userId)
  if (userError) throw userError

  // Matches nothing when this account isn't linked to a parents row.
  const { error: parentError } = await supabase
    .from("parents")
    .update({
      first_name: firstName,
      last_name: lastName,
      mobile_number: mobileNumber,
    })
    .eq("parishioner_id", userId)
  if (parentError) throw parentError

  // The old picture goes last, once nothing points at it. A full URL (an
  // OAuth avatar, a legacy row) isn't ours to delete.
  if (pictureChanged && currentPicture && !currentPicture.includes("://")) {
    await removeFiles(STORAGE_BUCKET, [currentPicture]).catch((error) =>
      console.warn("[profile] couldn't remove the old picture", error)
    )
  }
}

export type UpdateProfileDetailsInput = {
  userId: string
  ethnicity?: string
  gender?: string
  /** `date` key ("yyyy-MM-01"): month precision. */
  birthday?: string
}

/** Saves one About You field; these live on `profiles` only. */
export async function updateProfileDetails({
  userId,
  ethnicity,
  gender,
  birthday,
}: UpdateProfileDetailsInput) {
  const { data, error } = await supabase
    .from("profiles")
    .update({
      ...(ethnicity !== undefined && { ethnicity }),
      ...(gender !== undefined && { gender }),
      ...(birthday !== undefined && { birthday }),
    })
    .eq("id", userId)
    .select("id")
  if (error) throw error
  if (data.length === 0) throw new PermissionDeniedError()
}

export const NOTIFICATION_PREFERENCE_KEYS = [
  "general_announcements",
  "ministry_updates",
  "comments",
  "submission_updates",
  "upcoming_events",
] as const

export type NotificationPreferenceKey =
  (typeof NOTIFICATION_PREFERENCE_KEYS)[number]

export type NotificationPreferences = Record<NotificationPreferenceKey, boolean>

/**
 * The user's notification switches. A missing row reads as all off, so
 * callers always get real booleans.
 */
export async function fetchNotificationPreferences(
  userId: string
): Promise<NotificationPreferences> {
  const { data, error } = await supabase
    .from("notification_preferences")
    .select(NOTIFICATION_PREFERENCE_KEYS.join(", "))
    .eq("user_id", userId)
    .maybeSingle()
  if (error) throw error

  const row = data as Partial<NotificationPreferences> | null
  return {
    general_announcements: row?.general_announcements ?? false,
    ministry_updates: row?.ministry_updates ?? false,
    comments: row?.comments ?? false,
    submission_updates: row?.submission_updates ?? false,
    upcoming_events: row?.upcoming_events ?? false,
  }
}

export type SetNotificationPreferenceInput = {
  userId: string
  key: NotificationPreferenceKey
  value: boolean
}

/**
 * Saves one switch. A trigger normally creates the row at sign-up; if it is
 * missing the update matches nothing, so the row is inserted instead.
 */
export async function setNotificationPreference({
  userId,
  key,
  value,
}: SetNotificationPreferenceInput) {
  const patch: Partial<NotificationPreferences> = { [key]: value }
  const { data, error } = await supabase
    .from("notification_preferences")
    .update(patch)
    .eq("user_id", userId)
    .select("user_id")
  if (error) throw error
  if (data.length > 0) return

  const { error: insertError } = await supabase
    .from("notification_preferences")
    .insert({ ...patch, user_id: userId })
  if (insertError) throw insertError
}
