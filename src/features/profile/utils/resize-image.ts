export const PROFILE_PICTURE_TYPES = ["image/jpeg", "image/png", "image/webp"]
export const PROFILE_PICTURE_MAX_BYTES = 10 * 1024 * 1024

/** Why a picked picture can't be used, or `null`. */
export function profilePictureError(file: File) {
  if (!PROFILE_PICTURE_TYPES.includes(file.type))
    return "Choose a JPG, PNG or WebP image."
  if (file.size > PROFILE_PICTURE_MAX_BYTES)
    return "Choose an image of 10 MB or less."
  return null
}

/**
 * Centre-crops to a square and scales down to `size` pixels, as a JPEG. A
 * profile picture never shows larger than this, so there's no need to upload
 * a phone photo at full size.
 */
export async function toSquareJpeg(file: File, size = 512): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const side = Math.min(bitmap.width, bitmap.height)
  const target = Math.min(size, side)

  const canvas = document.createElement("canvas")
  canvas.width = target
  canvas.height = target
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Couldn't prepare the image.")

  context.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    target,
    target
  )
  bitmap.close()

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Couldn't prepare the image.")),
      "image/jpeg",
      0.85
    )
  )
}
