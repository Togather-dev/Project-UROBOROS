import type {
  getFormForEdit,
  getFormResponses,
  getMinistryForms,
} from "@/features/ministries/forms/services/forms.service"
import type { AnswerQuestion } from "@/features/ministries/forms/schemas/answer.schema"
import type { Database } from "@/types/database"

// Derived from what the queries return, so they follow the select strings.
export type MinistryForm = Awaited<ReturnType<typeof getMinistryForms>>[number]

export type FormForEdit = NonNullable<
  Awaited<ReturnType<typeof getFormForEdit>>
>

export type FormResponse = Awaited<ReturnType<typeof getFormResponses>>[number]

export type FormRespondent = FormResponse["respondent"]

export type FormStatus = Database["public"]["Enums"]["form_status"]

export type FormAudienceType = Database["public"]["Enums"]["form_audience_type"]

/** Who a form is shared with: the whole ministry, or only `groupIds`. */
export type FormAudience = { type: FormAudienceType; groupIds: string[] }

/** The list's status filter; "all" applies none. Drafts only show under All. */
export type FormsFilter = "all" | "open" | "closed"

/** A page of a saved form, for answering or reading responses. */
export type AnswerPage = {
  title: string
  description: string
  questions: AnswerQuestion[]
}

/** What the signed-in user may do with a ministry's forms. */
export type FormsAccess = {
  /** Coordinator of the ministry, or holder of "Create and manage ministries". */
  isMinistryManager: boolean
  /** Groups where the user holds "Manage forms". */
  manageFormsGroupIds: ReadonlySet<string>
  userId?: string
  /** May create forms (manager, or "Manage forms" in any group). */
  canCreate: boolean
  isLoading: boolean
}
