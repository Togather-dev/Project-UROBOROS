import { z } from "zod"

const ukMobileNumberRegex = /^(?:07\d{9}|\+447\d{9})$/

export const createProfileSchema = z
  .object({
    firstName: z.string().trim().min(1, {
      error: "First name is required.",
    }),
    lastName: z.string().trim().min(1, {
      error: "Last name is required.",
    }),
    mobileNumber: z.string().trim().regex(ukMobileNumberRegex, {
      error: "Enter a valid Contact Tel No.",
    }),
    email: z.email({
      error: "Please enter a valid email address.",
    }),
    password: z.string().min(8, {
      error: "Password must be at least 8 characters.",
    }),
    confirmPassword: z.string().min(1, {
      error: "Please confirm your password.",
    }),
    consent: z.boolean().refine((value) => value, {
      error: "You must agree before creating a profile.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: "Passwords do not match.",
  })

export type CreateProfileInput = z.infer<typeof createProfileSchema>
