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
