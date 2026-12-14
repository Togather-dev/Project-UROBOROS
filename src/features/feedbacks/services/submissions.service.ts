import {
  SUBMISSION_BUCKET,
  type FeatureRequestInput,
  type FeedbackInput,
} from "@/features/feedbacks/schemas/submission.schema"
import type {
  FeatureRequestStatus,
  FeedbackStatus,
  SubmissionKind,
  SubmissionMedia,
  SubmissionStatus,
} from "@/features/feedbacks/types/submission.types"
import {
  buildStoragePath,
  prepareAttachments,
  type PreparedFile,
} from "@/features/feedbacks/utils/attachments"
import { PermissionDeniedError } from "@/lib/errors"
import { removeFiles, uploadFile } from "@/lib/storage"
import { supabase } from "@/lib/supabase"

export const SUBMISSIONS_PAGE_SIZE = 10

/** What this client stamps on its rows; the INSERT policy allows it. */
const SOURCE = "web_app"

export type SubmitFeedbackInput = FeedbackInput & {
  userId: string
  media: SubmissionMedia
}
export type SubmitFeatureRequestInput = FeatureRequestInput & {
  userId: string
  media: SubmissionMedia
}

/** `attachmentsFailed` means the text was sent but the files were not. */
export type SubmitResult = { id: string; attachmentsFailed: boolean }

type AttachInput = {
  kind: SubmissionKind
  submissionId: string
  userId: string
  scope: string
  files: PreparedFile[]
}

/**
 * Uploads the files, then links them to the submission. Returns `false` if any
 * step failed, after removing whatever had already uploaded; the submission
 * itself is kept. Not transactional, as in v2: the submission lands first.
 */
async function uploadAndLink({
  kind,
  submissionId,
  userId,
  scope,
  files,
}: AttachInput) {
  if (files.length === 0) return true

  // allSettled, not all: a failure must not return while other uploads are
  // still in flight, or their objects would escape the clean-up below.
  const results = await Promise.allSettled(
    files.map(async (file) => {
      const path = await uploadFile({
        bucket: SUBMISSION_BUCKET,
        path: buildStoragePath({ kind, scope, userId, submissionId, file }),
        file: file.file,
        contentType: file.mimeType,
      })
      return { file, path }
    })
  )

  const uploaded = results.flatMap((result) =>
    result.status === "fulfilled" ? [result.value] : []
  )
  const cleanUp = async (reason: unknown) => {
    console.warn("[feedback] attachments failed", reason)
    try {
      await removeFiles(
        SUBMISSION_BUCKET,
        uploaded.map(({ path }) => path)
      )
    } catch (error) {
      console.warn("[feedback] couldn't remove uploads", error)
    }
    return false
  }

  const failed = results.find((result) => result.status === "rejected")
  if (failed) return cleanUp(failed.reason)

  const rows = uploaded.map(({ file, path }) => ({
    name: file.name,
    storage_path: path,
    mime_type: file.mimeType,
    file_size: file.size,
    bucket_id: SUBMISSION_BUCKET,
  }))

  const { error } =
    kind === "feedback"
      ? await supabase
          .from("feedback_files")
          .insert(rows.map((row) => ({ ...row, feedback_id: submissionId })))
      : await supabase
          .from("feature_request_files")
          .insert(
            rows.map((row) => ({ ...row, feature_request_id: submissionId }))
          )
  if (error) return cleanUp(error)

  return true
}

/**
 * Files are checked first, so a bad file fails before anything is sent.
 * `status`, `data_scope` and the admin columns are deliberately not sent: the
 * database defaults them and the INSERT policy rejects anything else.
 */
export async function submitFeedback({
  userId,
  subject,
  description,
  media,
}: SubmitFeedbackInput): Promise<SubmitResult> {
  const files = prepareAttachments(media)

  const { data, error } = await supabase
    .from("feedbacks")
    .insert({
      user_id: userId,
      source: SOURCE,
      subject: subject.trim(),
      description: description.trim() || null,
    })
    .select("id, data_scope")
    .single()
  if (error) throw error

  const attached = await uploadAndLink({
    kind: "feedback",
    submissionId: data.id,
    userId,
    scope: data.data_scope,
    files,
  })
  return { id: data.id, attachmentsFailed: !attached }
}

export async function submitFeatureRequest({
  userId,
  title,
  description,
  reason,
  media,
}: SubmitFeatureRequestInput): Promise<SubmitResult> {
  const files = prepareAttachments(media)

  const { data, error } = await supabase
    .from("feature_requests")
    .insert({
      user_id: userId,
      source: SOURCE,
      title: title.trim(),
      description: description.trim(),
      reason: reason.trim() || null,
    })
    .select("id, data_scope")
    .single()
  if (error) throw error

  const attached = await uploadAndLink({
    kind: "feature_request",
    submissionId: data.id,
    userId,
    scope: data.data_scope,
    files,
  })
  return { id: data.id, attachmentsFailed: !attached }
}

type ListParams = {
  /** Omit for both kinds. */
  kind?: SubmissionKind
  /** Zero-based page index. */
  page: number
  pageSize?: number
}

/** The signed-in user's own feedback and feature requests, newest first. */
export async function getMySubmissions({
  kind,
  page,
  pageSize = SUBMISSIONS_PAGE_SIZE,
}: ListParams) {
  const { data, error } = await supabase.rpc("get_my_submissions", {
    p_kind: kind,
    p_limit: pageSize,
    p_offset: page * pageSize,
  })
  if (error) throw error
  return data.map((row) => ({ ...row, kind: row.kind as SubmissionKind }))
}

/**
 * The inbox across both tables, newest first. The RPC requires
 * `administration.manage_feedback` and is scoped by RLS. A guest row has no
 * user, so the nullable columns are narrowed here.
 */
export async function getAdminInbox({
  kind,
  page,
  pageSize = SUBMISSIONS_PAGE_SIZE,
}: ListParams) {
  const { data, error } = await supabase.rpc("get_admin_submissions", {
    p_kind: kind,
    p_limit: pageSize,
    p_offset: page * pageSize,
  })
  if (error) throw error
  return data.map((row) => ({
    ...row,
    kind: row.kind as SubmissionKind,
    user_id: row.user_id as string | null,
    submitter_name: row.submitter_name as string | null,
    submitter_email: row.submitter_email as string | null,
  }))
}

/** Row counts per status; the page folds them into New / In Review / Completed. */
export async function getAdminInboxCounts(kind?: SubmissionKind) {
  const { data, error } = await supabase.rpc("get_admin_submission_counts", {
    p_kind: kind,
  })
  if (error) throw error
  return data
}

/**
 * Who wrote the reply, for the author's view. Read from `profiles`, which any
 * signed-in user can read (unlike `users`). Null when nobody has replied or
 * the responder's account is gone.
 */
async function getResponder(userId: string | null) {
  if (!userId) return null

  const { data, error } = await supabase
    .from("profiles")
    .select("first_name, last_name, role, profile_picture_url")
    .eq("id", userId)
    .maybeSingle()
  if (error) throw error
  return data
}

/**
 * One submission for either audience (RLS lets an owner read their own and an
 * admin read their scope). `null` when the row is gone or not visible. Both
 * tables are normalised to the same shape so the views don't branch.
 */
export async function getSubmission(kind: SubmissionKind, id: string) {
  if (kind === "feedback") {
    const { data, error } = await supabase
      .from("feedbacks")
      .select(
        "id, subject, description, status, admin_response, responded_at, responded_by, created_at, user_id, name, email, files:feedback_files(id, name, url, storage_path, mime_type)"
      )
      .eq("id", id)
      .maybeSingle()
    if (error) throw error
    if (!data) return null

    return {
      kind,
      id: data.id,
      title: data.subject,
      description: data.description ?? "",
      reason: null as string | null,
      status: data.status as SubmissionStatus,
      adminResponse: data.admin_response,
      respondedAt: data.responded_at,
      responder: await getResponder(data.responded_by),
      createdAt: data.created_at,
      userId: data.user_id,
      contactName: data.name,
      contactEmail: data.email,
      files: data.files.map((file) => ({
        id: file.id,
        name: file.name ?? "Attachment",
        url: file.url as string | null,
        storagePath: file.storage_path as string | null,
        mimeType: file.mime_type as string | null,
      })),
    }
  }

  const { data, error } = await supabase
    .from("feature_requests")
    .select(
      "id, title, description, reason, status, admin_response, responded_at, responded_by, created_at, user_id, files:feature_request_files(id, name, storage_path, mime_type)"
    )
    .eq("id", id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null

  return {
    kind,
    id: data.id,
    title: data.title,
    description: data.description,
    reason: data.reason,
    status: data.status as SubmissionStatus,
    adminResponse: data.admin_response,
    respondedAt: data.responded_at,
    responder: await getResponder(data.responded_by),
    createdAt: data.created_at,
    userId: data.user_id as string | null,
    contactName: null as string | null,
    contactEmail: null as string | null,
    files: data.files.map((file) => ({
      id: file.id,
      name: file.name,
      url: null as string | null,
      storagePath: file.storage_path as string | null,
      mimeType: file.mime_type as string | null,
    })),
  }
}

/**
 * The account behind a submission, for the admin view. The RPC requires
 * `administration.manage_feedback` and checks the scope. Null for a guest or
 * an account that no longer exists.
 */
export async function getSubmissionSubmitter(kind: SubmissionKind, id: string) {
  const { data, error } = await supabase
    .rpc("get_admin_submission_submitter", { p_kind: kind, p_id: id })
    .maybeSingle()
  if (error) throw error
  return data
}

export type UpdateSubmissionInput = {
  kind: SubmissionKind
  id: string
  status: SubmissionStatus
  adminResponse: string
}

/**
 * Saves status and reply in ONE statement, so the notification trigger fires
 * once. An UPDATE that RLS filters out still "succeeds" with zero rows, so the
 * row count is the only permission signal.
 */
export async function updateSubmission({
  kind,
  id,
  status,
  adminResponse,
}: UpdateSubmissionInput) {
  const admin_response = adminResponse.trim() || null

  const { data, error } =
    kind === "feedback"
      ? await supabase
          .from("feedbacks")
          .update({ status: status as FeedbackStatus, admin_response })
          .eq("id", id)
          .select("id")
      : await supabase
          .from("feature_requests")
          .update({ status: status as FeatureRequestStatus, admin_response })
          .eq("id", id)
          .select("id")

  if (error) throw error
  if (data.length === 0)
    throw new PermissionDeniedError(
      "You don't have permission to update this submission."
    )
}
