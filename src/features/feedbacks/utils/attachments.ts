import {
  attachmentsSchema,
  DOCUMENT_MIME_TYPES,
} from "@/features/feedbacks/schemas/submission.schema"
import type {
  SubmissionKind,
  SubmissionMedia,
} from "@/features/feedbacks/types/submission.types"
import { getFileExtension, slugifyFileName } from "@/lib/format"

/** A file that can't be sent (too large, wrong type). Shown to the user as-is. */
export class AttachmentError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "AttachmentError"
  }
}

/** A picked file, checked and ready to upload. */
export type PreparedFile = {
  kind: SubmissionMedia["kind"]
  /** The name the sender will recognise; stored on the file row. */
  name: string
  file: File
  ext: string
  mimeType: string
  size: number
}

function prepareFile(kind: SubmissionMedia["kind"], file: File): PreparedFile {
  const ext = getFileExtension(file.name) ?? ""

  return {
    kind,
    name: file.name,
    file,
    ext,
    // A document's type comes from its extension; an unknown one stays empty,
    // which the schema rejects.
    mimeType:
      kind === "document"
        ? (DOCUMENT_MIME_TYPES[ext] ?? "")
        : file.type || "application/octet-stream",
    size: file.size,
  }
}

/**
 * Checks count, size and type against the limits. Does no network work, so a
 * rejected file means nothing was sent yet.
 *
 * @throws AttachmentError with a message fit to show the user.
 */
export function prepareAttachments(media: SubmissionMedia): PreparedFile[] {
  const prepared = media.files.map((file) => prepareFile(media.kind, file))

  const result = attachmentsSchema.safeParse(prepared)
  if (!result.success) throw new AttachmentError(result.error.issues[0].message)
  return prepared
}

/** The first problem with a selection, or `null`, for checking as files are picked. */
export function attachmentProblem(media: SubmissionMedia) {
  try {
    prepareAttachments(media)
    return null
  } catch (error) {
    return error instanceof AttachmentError ? error.message : null
  }
}

type StoragePathInput = {
  kind: SubmissionKind
  /** The submission's `data_scope`, as stored by the database. */
  scope: string
  userId: string
  submissionId: string
  file: Pick<PreparedFile, "name" | "ext">
}

/**
 * <feedback|feature_requests>/<scope>/<user id>/<submission id>/<file>. The
 * storage and file-row policies both check this exact prefix.
 *
 * The random suffix matters: uploads run in parallel with `upsert: false`, so
 * two files that share a name must not land on the same key.
 */
export function buildStoragePath({
  kind,
  scope,
  userId,
  submissionId,
  file,
}: StoragePathInput) {
  const folder = kind === "feedback" ? "feedback" : "feature_requests"
  const base = slugifyFileName(file.name.replace(/\.[^/.]+$/, ""))
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const ext = file.ext ? `.${file.ext}` : ""
  return `${folder}/${scope}/${userId}/${submissionId}/${base}-${unique}${ext}`
}

const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp", "heic", "heif"]
const VIDEO_EXTENSIONS = ["mp4", "mov", "m4v", "webm"]

/**
 * How to show a stored file. New rows carry a MIME type; legacy landing-page
 * rows don't, so their name or public link decides.
 */
export function fileKind(file: {
  name: string
  mimeType: string | null
  url: string | null
}): SubmissionMedia["kind"] {
  if (file.mimeType?.startsWith("image/")) return "image"
  if (file.mimeType?.startsWith("video/")) return "video"
  if (file.mimeType) return "document"

  const extension =
    getFileExtension(file.name) ??
    (file.url ? getFileExtension(file.url.split("?")[0]) : null)
  if (extension && IMAGE_EXTENSIONS.includes(extension)) return "image"
  if (extension && VIDEO_EXTENSIONS.includes(extension)) return "video"
  return "document"
}
