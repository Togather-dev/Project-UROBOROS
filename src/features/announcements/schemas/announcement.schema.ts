import { z } from "zod"

import {
  LIMIT_BY_TYPE,
  MAX_FILE_SIZE_BYTES,
  isAcceptedFile,
  type AttachmentType,
} from "@/features/announcements/utils/attachments"

export const announcementSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required.")
      .max(150, "Keep the title under 150 characters."),
    content: z.string().trim().min(1, "Write something to announce."),
    attachmentType: z.enum(["none", "images", "video", "documents"]),
    newFiles: z.array(z.instanceof(File)),
    /** Ids of the post's existing files that are still attached. */
    keptFileIds: z.array(z.string()),
  })
  .superRefine((values, ctx) => {
    const type: AttachmentType = values.attachmentType
    if (type === "none") return

    const total = values.newFiles.length + values.keptFileIds.length
    const limit = LIMIT_BY_TYPE[type]
    if (total > limit) {
      ctx.addIssue({
        code: "custom",
        path: ["newFiles"],
        message:
          type === "video"
            ? "You can attach one video."
            : `You can attach up to ${limit} files.`,
      })
    }

    const wrongType = values.newFiles.find(
      (file) => !isAcceptedFile(file, type)
    )
    if (wrongType) {
      ctx.addIssue({
        code: "custom",
        path: ["newFiles"],
        message: `${wrongType.name} isn't a supported file type.`,
      })
    }

    const tooLarge = values.newFiles.find(
      (file) => file.size > MAX_FILE_SIZE_BYTES
    )
    if (tooLarge) {
      ctx.addIssue({
        code: "custom",
        path: ["newFiles"],
        message: `${tooLarge.name} is larger than 50 MB.`,
      })
    }
  })

export type AnnouncementInput = z.infer<typeof announcementSchema>
