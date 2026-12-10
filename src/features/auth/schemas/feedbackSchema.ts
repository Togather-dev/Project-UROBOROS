import { z } from "zod"

export const FEEDBACK_MAX_ATTACHMENTS = 10
export const FEEDBACK_MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024

const acceptedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]

const imageAttachmentSchema = z
  .custom<File>(
    (value) => typeof File !== "undefined" && value instanceof File,
    { error: "Please select a valid image." }
  )
  .refine((file) => acceptedImageTypes.includes(file.type), {
    error: "Only JPEG, PNG, WebP, and GIF images are supported.",
  })
  .refine((file) => file.size <= FEEDBACK_MAX_ATTACHMENT_SIZE, {
    error: "Each image must be 10 MB or smaller.",
  })

export const feedbackSchema = z.object({
  name: z.string().trim().max(100, {
    error: "Name must be 100 characters or fewer.",
  }),
  email: z
    .string()
    .trim()
    .pipe(
      z.email({
        error: "Please enter a valid email address.",
      })
    ),
  subject: z
    .string()
    .trim()
    .min(1, {
      error: "Subject is required.",
    })
    .max(150, {
      error: "Subject must be 150 characters or fewer.",
    }),
  description: z.string().trim().optional(),
  attachments: z.array(imageAttachmentSchema).max(FEEDBACK_MAX_ATTACHMENTS, {
    error: `You can attach up to ${FEEDBACK_MAX_ATTACHMENTS} images.`,
  }),
})

export type FeedbackInput = z.infer<typeof feedbackSchema>
