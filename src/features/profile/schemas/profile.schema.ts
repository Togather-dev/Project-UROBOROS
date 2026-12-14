import { z } from "zod"

/** UK mobile: 07######### or +447######### (spaces ignored), as in v2. */
const mobileNumber = z
  .string()
  .min(1, "Mobile number is required")
  .refine(
    (value) => /^(?:\+44|0)7\d{9}$/.test(value.replace(/\s+/g, "")),
    "Enter a valid UK mobile number"
  )

export const profileFormSchema = z.object({
  // Trim before the length check so a whitespace-only name is rejected.
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  mobileNumber,
})

export type ProfileFormValues = z.infer<typeof profileFormSchema>

// A guardian added by hand takes the same fields as your own profile; a child
// has no mobile number of their own.
export const addGuardianSchema = profileFormSchema
export const childSchema = profileFormSchema.omit({ mobileNumber: true })

// The add/edit dialog keeps one form shape for both. A child has no mobile
// field on screen, so the value stays empty and passes unchecked.
export const childFormSchema = childSchema.extend({ mobileNumber: z.string() })

export type FamilyMemberInput = z.infer<typeof addGuardianSchema>

/** Inviting only needs the email of an existing account. */
export const inviteFamilySchema = z.object({
  email: z.email("Enter a valid email"),
})

export const changeEmailSchema = z.object({
  email: z.email("Enter a valid email"),
})

const newPasswordFields = z.object({
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
})

const passwordsMatch = (data: { password: string; confirmPassword: string }) =>
  data.password === data.confirmPassword

const passwordsMatchError = {
  message: "Passwords do not match",
  path: ["confirmPassword"],
}

export const changePasswordSchema = newPasswordFields
  .extend({
    currentPassword: z.string().min(1, "Current password is required"),
  })
  .refine(passwordsMatch, passwordsMatchError)

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>

// OAuth accounts have no current password to confirm against.
export const setPasswordSchema = newPasswordFields.refine(
  passwordsMatch,
  passwordsMatchError
)

export type SetPasswordInput = z.infer<typeof setPasswordSchema>
