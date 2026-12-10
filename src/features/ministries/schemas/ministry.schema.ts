import { z } from "zod"

const description = z
  .string()
  .trim()
  .max(128, "Keep the description under 128 characters.")

export const ministrySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Ministry name is required.")
    .max(255, "Keep the name under 255 characters."),
  description,
  coordinatorIds: z
    .array(z.string())
    .min(1, "Choose at least one coordinator."),
})

export type MinistryInput = z.infer<typeof ministrySchema>

export const groupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Group name is required.")
    .max(255, "Keep the name under 255 characters."),
  description,
})

export type GroupInput = z.infer<typeof groupSchema>
