import type { AnswerQuestion } from "@/features/ministries/forms/schemas/answer.schema"
import {
  formBuilderSchema,
  type FormBuilderValues,
} from "@/features/ministries/forms/schemas/form-builder.schema"
import type {
  AnswerPage,
  FormAudience,
  FormForEdit,
  FormsAccess,
  FormsFilter,
  FormStatus,
  MinistryForm,
} from "@/features/ministries/forms/types/form.types"

export const FORM_STATUS_LABELS: Record<FormStatus, string> = {
  draft: "Draft",
  open: "Open",
  closed: "Closed",
}

/** The status a filter applies; "all" applies none. */
export const filterToStatus = (filter: FormsFilter): FormStatus | undefined =>
  filter === "all" ? undefined : filter

const byPosition = (a: { position: number }, b: { position: number }) =>
  a.position - b.position

/**
 * A saved form as builder values: nested rows sorted by position, null text
 * columns as empty inputs.
 */
export const toBuilderValues = (form: FormForEdit): FormBuilderValues => ({
  title: form.title,
  description: form.description ?? "",
  pages: [...form.pages].sort(byPosition).map((page) => ({
    id: page.id,
    title: page.title ?? "",
    description: page.description ?? "",
    questions: [...page.questions].sort(byPosition).map((question) => ({
      id: question.id,
      question: question.question,
      question_type: question.question_type,
      required: question.required,
      options: [...question.options]
        .sort(byPosition)
        .map((option) => ({ id: option.id, label: option.label })),
    })),
  })),
})

/**
 * Dotted paths of every spot that blocks saving, e.g. `title`,
 * `pages.0.questions.1.question`, `pages.0.questions.1.options.2.label`, or
 * `pages.0.questions.1` for a choice question with no options.
 */
export const getInvalidPaths = (values: FormBuilderValues): Set<string> =>
  new Set(
    formBuilderSchema
      .safeParse(values)
      .error?.issues.map((issue) => issue.path.join(".")) ?? []
  )

/** A saved form's sharing settings; takes a list row or a full form. */
export const toAudience = (
  form: Pick<MinistryForm, "audience_type" | "groups">
): FormAudience => ({
  type: form.audience_type,
  groupIds: form.groups.map((group) => group.group_id),
})

/**
 * Whether the signed-in user may manage (edit, share, publish, delete, read the
 * responses of) a form. Mirrors `private.can_manage_form`:
 *
 * - the ministry's managers manage every form;
 * - a member with "Manage forms" manages a form shared with selected groups
 *   when they hold the permission in every one of those groups;
 * - a form they created that isn't shared with any group yet stays theirs
 *   while they hold the permission in some group of the ministry.
 *
 * All-ministry forms stay with the ministry's managers.
 */
export const canManageForm = (
  form: Pick<MinistryForm, "audience_type" | "groups" | "created_by">,
  {
    isMinistryManager,
    userId,
    manageFormsGroupIds,
  }: Pick<FormsAccess, "isMinistryManager" | "userId" | "manageFormsGroupIds">
) => {
  if (isMinistryManager) return true
  if (form.audience_type !== "selected_groups") return false
  if (form.groups.length > 0) {
    return form.groups.every((group) => manageFormsGroupIds.has(group.group_id))
  }
  return (
    Boolean(userId) &&
    form.created_by === userId &&
    manageFormsGroupIds.size > 0
  )
}

/** How many questions a listed form has across all its pages. */
export const getQuestionCount = (form: MinistryForm) =>
  form.pages.reduce((count, page) => count + (page.questions[0]?.count ?? 0), 0)

/**
 * A saved form's pages for answering or reading responses: sorted by
 * position, with every question's id guaranteed (saved rows always have one).
 */
export const toAnswerPages = (form: FormForEdit): AnswerPage[] =>
  toBuilderValues(form).pages.map((page) => ({
    title: page.title,
    description: page.description,
    questions: page.questions.filter((question): question is AnswerQuestion =>
      Boolean(question.id)
    ),
  }))
