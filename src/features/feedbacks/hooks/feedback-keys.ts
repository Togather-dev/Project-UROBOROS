import type { SubmissionKind } from "@/features/feedbacks/types/submission.types"

/** Query keys for feedback and feature requests, both the author's and the inbox. */
export const feedbackKeys = {
  all: ["feedback"] as const,
  mine: (kind: SubmissionKind | undefined) =>
    [...feedbackKeys.all, "mine", kind ?? "all"] as const,
  detail: (kind: SubmissionKind | null, id: string | null) =>
    [...feedbackKeys.all, "detail", kind, id] as const,
  /** Signed links for one submission's private files. They expire. */
  fileUrls: (submissionId: string) =>
    [...feedbackKeys.all, "file-urls", submissionId] as const,
  inbox: (kind: SubmissionKind | undefined) =>
    [...feedbackKeys.all, "inbox", kind ?? "all"] as const,
  counts: (kind: SubmissionKind | undefined) =>
    [...feedbackKeys.all, "counts", kind ?? "all"] as const,
  /** Admin-only: the account behind one submission. */
  submitter: (kind: SubmissionKind, id: string) =>
    [...feedbackKeys.all, "submitter", kind, id] as const,
}
