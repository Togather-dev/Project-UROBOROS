import { z } from "zod"

/** Length limits, shared by the forms and their counters. The DB repeats looser backstops. */
export const SUBMISSION_LIMITS = {
  titleMin: 3,
  titleMax: 120,
  descriptionMin: 10,
  descriptionMax: 2000,
  reasonMax: 1000,
  responseMax: 2000,
} as const

const title = (label: string) =>
  z
    .string()
    .trim()
    .min(
      SUBMISSION_LIMITS.titleMin,
      `${label} must be at least ${SUBMISSION_LIMITS.titleMin} characters`
    )
    .max(
      SUBMISSION_LIMITS.titleMax,
      `${label} must be ${SUBMISSION_LIMITS.titleMax} characters or fewer`
    )

const description = z
  .string()
  .trim()
  .min(
    SUBMISSION_LIMITS.descriptionMin,
    `Please add at least ${SUBMISSION_LIMITS.descriptionMin} characters`
  )
  .max(
    SUBMISSION_LIMITS.descriptionMax,
    `Please keep this under ${SUBMISSION_LIMITS.descriptionMax} characters`
  )

// Feedback can be just a subject, so an empty description is fine here and
// only the upper bound applies. A feature request still needs one.
const optionalDescription = z
  .string()
  .trim()
  .max(
    SUBMISSION_LIMITS.descriptionMax,
    `Please keep this under ${SUBMISSION_LIMITS.descriptionMax} characters`
  )

export const feedbackSchema = z.object({
  subject: title("Subject"),
  description: optionalDescription,
})

export const featureRequestSchema = z.object({
  title: title("Title"),
  description,
  reason: z
    .string()
    .trim()
    .max(
      SUBMISSION_LIMITS.reasonMax,
      `Please keep this under ${SUBMISSION_LIMITS.reasonMax} characters`
    ),
})

export const adminResponseSchema = z
  .object({
    status: z.string().min(1, "Choose a status"),
    response: z
      .string()
      .trim()
      .max(
        SUBMISSION_LIMITS.responseMax,
        `Please keep the reply under ${SUBMISSION_LIMITS.responseMax} characters`
      ),
  })
  // Mirrors the DB check on feature_requests: a decline has to explain itself.
  .refine((value) => value.status !== "declined" || value.response.length > 0, {
    message: "Add a short explanation before declining a request",
    path: ["response"],
  })

/** The private Storage bucket for attachments. Must match the bucket migration. */
export const SUBMISSION_BUCKET = "submission-attachments"

const MB = 1024 * 1024

/**
 * Attachment limits. Photos, one video and documents are mutually exclusive,
 * so `maxCount` applies to whichever kind is chosen. The video cap matches
 * the bucket's limit.
 */
export const ATTACHMENT_LIMITS = {
  maxCount: 5,
  maxImageBytes: 10 * MB,
  maxDocumentBytes: 10 * MB,
  maxVideoBytes: 50 * MB,
} as const

/**
 * Accepted documents, by extension. The extension decides the MIME type, as
 * in v2, rather than whatever the browser guessed.
 */
export const DOCUMENT_MIME_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  txt: "text/plain",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif"
export const VIDEO_ACCEPT = "video/mp4,video/quicktime,video/webm"
export const DOCUMENT_ACCEPT = Object.keys(DOCUMENT_MIME_TYPES)
  .map((ext) => `.${ext}`)
  .join(",")

export const ATTACHMENT_HINT = `Up to ${ATTACHMENT_LIMITS.maxCount} photos, 1 video, or ${ATTACHMENT_LIMITS.maxCount} files (PDF, TXT, DOC, DOCX). Photos and files up to 10 MB, video up to 50 MB.`

const MAX_BYTES = {
  image: ATTACHMENT_LIMITS.maxImageBytes,
  video: ATTACHMENT_LIMITS.maxVideoBytes,
  document: ATTACHMENT_LIMITS.maxDocumentBytes,
} as const

/** A file just before upload: its kind, name, type and size. */
const preparedFileSchema = z
  .object({
    kind: z.enum(["image", "video", "document"]),
    name: z.string().min(1),
    mimeType: z.string(),
    size: z.number().int().nonnegative(),
  })
  .superRefine((file, ctx) => {
    if (file.size > MAX_BYTES[file.kind]) {
      ctx.addIssue({
        code: "custom",
        message: `${file.name} is larger than ${MAX_BYTES[file.kind] / MB} MB`,
        path: ["size"],
      })
    }
    if (
      file.kind === "document" &&
      !Object.values(DOCUMENT_MIME_TYPES).includes(file.mimeType)
    ) {
      ctx.addIssue({
        code: "custom",
        message: `${file.name} isn't a supported file type`,
        path: ["mimeType"],
      })
    }
  })

export const attachmentsSchema = z
  .array(preparedFileSchema)
  .max(
    ATTACHMENT_LIMITS.maxCount,
    `You can attach up to ${ATTACHMENT_LIMITS.maxCount} files`
  )

export type FeedbackInput = z.infer<typeof feedbackSchema>
export type FeatureRequestInput = z.infer<typeof featureRequestSchema>
export type AdminResponseInput = z.infer<typeof adminResponseSchema>
