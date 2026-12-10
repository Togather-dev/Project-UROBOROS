import type { FormBuilderValues } from "@/features/ministries/forms/schemas/form-builder.schema"
import { PermissionDeniedError } from "@/lib/errors"
import { getPageRange } from "@/lib/pagination"
import { supabase } from "@/lib/supabase"
import type { Database, Json } from "@/types/database"

type FormStatus = Database["public"]["Enums"]["form_status"]
type FormAudienceType = Database["public"]["Enums"]["form_audience_type"]

export const FORMS_PAGE_SIZE = 10

/** Escapes LIKE wildcards so a typed "%" or "_" matches literally. */
const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&")

/**
 * One page of a ministry's forms, newest first, with what the manage menu
 * needs: sharing settings and a question count per page (to gate Publish).
 * Visibility is left to RLS (`private.can_view_form`).
 */
export async function getMinistryForms({
  ministryId,
  status,
  search,
  page,
}: {
  ministryId: string
  /** Omit for every status the viewer can see. */
  status?: FormStatus
  search?: string
  page: number
}) {
  const { from, to } = getPageRange(page, FORMS_PAGE_SIZE)
  const term = search?.trim()

  let query = supabase
    .from("forms")
    .select(
      `id, title, description, status, created_at, created_by, audience_type,
      groups:form_groups(group_id),
      pages:form_pages(questions:form_questions(count))`
    )
    .eq("ministry_id", ministryId)

  if (status) query = query.eq("status", status)
  if (term) query = query.ilike("title", `%${escapeLike(term)}%`)

  const { data, error } = await query
    .order("created_at", { ascending: false })
    .range(from, to)

  if (error) throw error
  return data
}

/**
 * Creates or updates a form (heading, pages, questions, options) in one
 * transaction (`save_form`) and returns its id. Rows keep their ids across
 * saves; reload afterwards to pick up the ids of new rows.
 */
export async function saveForm({
  formId,
  ministryId,
  values,
}: {
  /** Omit to create a new draft. */
  formId?: string
  ministryId: string
  values: FormBuilderValues
}) {
  const { data, error } = await supabase.rpc("save_form", {
    p_ministry_id: ministryId,
    p_title: values.title.trim(),
    p_description: values.description.trim(),
    p_pages: values.pages as unknown as Json,
    ...(formId ? { p_form_id: formId } : {}),
  })

  if (error) throw error
  return data
}

/**
 * A form with its pages, questions and options. Nested rows come back
 * unordered; `toBuilderValues` sorts them by position.
 */
export async function getFormForEdit(formId: string) {
  const { data, error } = await supabase
    .from("forms")
    .select(
      `id, ministry_id, title, description, status, audience_type, created_by,
      allow_multiple_submissions,
      groups:form_groups(group_id),
      pages:form_pages(
        id, title, description, position,
        questions:form_questions(
          id, question, question_type, required, position,
          options:form_question_options(id, label, position)
        )
      )`
    )
    .eq("id", formId)
    .maybeSingle()

  if (error) throw error
  return data
}

/** Opens (publishes) or closes a form. Members can't see drafts. */
export async function setFormStatus({
  formId,
  status,
}: {
  formId: string
  status: FormStatus
}) {
  const { data, error } = await supabase
    .from("forms")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", formId)
    .select("id")

  if (error) throw error
  if (!data.length) {
    throw new PermissionDeniedError(
      "You don't have permission to change this form."
    )
  }
}

/** Shares a form with the whole ministry or selected groups (`set_form_audience`). */
export async function setFormAudience({
  formId,
  audienceType,
  groupIds,
}: {
  formId: string
  audienceType: FormAudienceType
  /** Ignored (and cleared) for all-ministry. */
  groupIds: string[]
}) {
  const { error } = await supabase.rpc("set_form_audience", {
    p_form_id: formId,
    p_audience_type: audienceType,
    p_group_ids: groupIds,
  })

  if (error) throw error
}

/** Deletes a form with its pages, questions and responses. */
export async function deleteForm(formId: string) {
  const { data, error } = await supabase
    .from("forms")
    .delete()
    .eq("id", formId)
    .select("id")

  if (error) throw error
  if (!data.length) {
    throw new PermissionDeniedError(
      "You don't have permission to delete this form."
    )
  }
}

/**
 * The signed-in member's submitted response, if any. Filters on
 * `submitted_by` because managers can read everyone's submissions.
 */
export async function getMySubmission(formId: string, userId: string) {
  const { data, error } = await supabase
    .from("form_submissions")
    .select("id")
    .eq("form_id", formId)
    .eq("submitted_by", userId)
    .eq("status", "submitted")
    .limit(1)
    .maybeSingle()

  if (error) throw error
  return data
}

/** Creates the submission, writes the answers and marks it submitted. */
export async function submitFormResponse({
  formId,
  answers,
}: {
  formId: string
  /** One entry per answered question; see `toAnswerPayload`. */
  answers: { question_id: string; value: Json }[]
}) {
  const { data, error } = await supabase.rpc("submit_form_response", {
    p_form_id: formId,
    p_answers: answers,
  })

  if (error) throw error
  return data
}

/**
 * Every submitted response, newest first, with who sent it and their
 * answers. Unpaginated: the Summary tab aggregates across all of them.
 * RLS (`can_manage_form`) limits this to the form's managers.
 */
export async function getFormResponses(formId: string) {
  const { data, error } = await supabase
    .from("form_submissions")
    .select(
      `id, submitted_at,
      respondent:profiles(id, first_name, last_name, profile_picture_url),
      answers:form_answers(question_id, value)`
    )
    .eq("form_id", formId)
    .eq("status", "submitted")
    .order("submitted_at", { ascending: false })

  if (error) throw error
  return data
}
