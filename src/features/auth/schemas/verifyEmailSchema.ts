import { z } from "zod"

export const verifyEmailSchema = z.object({
  token: z.string().regex(/^\d{6}$/, {
    error: "Enter the six-digit verification code.",
  }),
})

export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>
