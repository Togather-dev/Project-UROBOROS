export type AttachmentType = "none" | "images" | "video" | "documents"

export const MAX_ATTACHMENTS = 10
export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024

export const ATTACHMENT_TYPE_OPTIONS: {
  value: AttachmentType
  label: string
  icon: string
}[] = [
  { value: "none", label: "None", icon: "mingcute:minus-circle-fill" },
  { value: "images", label: "Image(s)", icon: "mingcute:photo-album-fill" },
  { value: "video", label: "Video", icon: "mingcute:video-fill" },
  {
    value: "documents",
    label: "Document(s)",
    icon: "mingcute:attachment-2-fill",
  },
]

export const ATTACHMENT_TYPE_LABELS = Object.fromEntries(
  ATTACHMENT_TYPE_OPTIONS.map((option) => [option.value, option.label])
) as Record<AttachmentType, string>

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"]
const VIDEO_TYPES = ["video/mp4", "video/quicktime"]
const DOCUMENT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]
const DOCUMENT_EXTENSIONS = [
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".xls",
  ".xlsx",
]

export const ACCEPT_BY_TYPE: Record<Exclude<AttachmentType, "none">, string> = {
  images: IMAGE_TYPES.join(","),
  video: [...VIDEO_TYPES, ".mp4", ".mov"].join(","),
  documents: [...DOCUMENT_TYPES, ...DOCUMENT_EXTENSIONS].join(","),
}

/** How many files each type allows. */
export const LIMIT_BY_TYPE: Record<AttachmentType, number> = {
  none: 0,
  images: MAX_ATTACHMENTS,
  video: 1,
  documents: MAX_ATTACHMENTS,
}

/** Which attachment type a stored or picked file belongs to, by MIME. */
export function attachmentTypeOf(mimeType: string | null | undefined) {
  if (mimeType?.startsWith("image/")) return "images" as const
  if (mimeType?.startsWith("video/")) return "video" as const
  return "documents" as const
}

/** Whether a picked file is allowed for `type`. Falls back to the extension. */
export function isAcceptedFile(file: File, type: AttachmentType) {
  if (type === "none") return false
  if (type === "images") return IMAGE_TYPES.includes(file.type)
  if (type === "video")
    return VIDEO_TYPES.includes(file.type) || /\.(mp4|mov)$/i.test(file.name)
  return (
    DOCUMENT_TYPES.includes(file.type) ||
    DOCUMENT_EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext))
  )
}

/** Attachment type implied by the files a post already has. */
export function inferAttachmentType(
  files: { type: string | null }[]
): AttachmentType {
  return files.length === 0 ? "none" : attachmentTypeOf(files[0].type)
}
