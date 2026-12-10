import type { FormsFilter } from "@/features/ministries/forms/types/form.types"

export const formKeys = {
  all: ["forms"] as const,
  lists: () => [...formKeys.all, "list"] as const,
  list: (ministryId: string, filter: FormsFilter, search: string) =>
    [...formKeys.lists(), ministryId, filter, search] as const,
  detail: (formId: string) => [...formKeys.all, "detail", formId] as const,
  mySubmission: (formId: string, userId: string | undefined) =>
    [...formKeys.all, "my-submission", formId, userId] as const,
  responses: (formId: string) =>
    [...formKeys.all, "responses", formId] as const,
}
