import { supabase } from "@/lib/supabase"

/** Public bucket shared by announcements, avatars and other media. */
export const STORAGE_BUCKET = "Uroboros"

type UploadFileInput = {
  bucket?: string
  path: string
  file: Blob
  contentType?: string
}

export async function uploadFile({
  bucket = STORAGE_BUCKET,
  path,
  file,
  contentType,
}: UploadFileInput) {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { contentType, upsert: false })

  if (error) throw error
  return data.path
}

export function getPublicUrl(path: string, bucket = STORAGE_BUCKET) {
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}

/**
 * Resolves a stored image reference to something an <img> can load: bare
 * bucket paths become public URLs, full URLs (legacy rows, OAuth avatars) pass
 * through untouched.
 */
export function resolveStorageUrl(pathOrUrl: string | null | undefined) {
  if (!pathOrUrl) return undefined
  return pathOrUrl.includes("://") ? pathOrUrl : getPublicUrl(pathOrUrl)
}

/** Deletes objects from a bucket. Missing paths are ignored, so it is retry-safe. */
export async function removeFiles(bucket: string, paths: string[]) {
  if (paths.length === 0) return
  const { error } = await supabase.storage.from(bucket).remove(paths)
  if (error) throw error
}

/**
 * Time-limited links for objects in a private bucket, keyed by path. A path
 * that can't be signed (gone, or not readable by the caller) is left out
 * rather than failing the rest. Never store these links: they expire.
 */
export async function createSignedUrls(
  bucket: string,
  paths: string[],
  expiresInSeconds = 3600
) {
  const urls: Record<string, string> = {}
  if (paths.length === 0) return urls

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrls(paths, expiresInSeconds)
  if (error) throw error

  for (const item of data) {
    if (item.path && item.signedUrl) urls[item.path] = item.signedUrl
  }
  return urls
}
