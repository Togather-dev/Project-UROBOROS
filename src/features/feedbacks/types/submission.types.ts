import type {
  getAdminInbox,
  getMySubmissions,
  getSubmission,
} from "@/features/feedbacks/services/submissions.service"
import type { Database } from "@/types/database"

/** The two underlying tables: `feedbacks` and `feature_requests`. */
export type SubmissionKind = "feedback" | "feature_request"

/** The All / Feedback / Requests tabs shared by both lists. */
export type SubmissionTab = "all" | SubmissionKind

export type FeedbackStatus = Database["public"]["Enums"]["feedback_status"]
export type FeatureRequestStatus =
  Database["public"]["Enums"]["feature_request_status"]
export type SubmissionStatus = FeedbackStatus | FeatureRequestStatus

/** A row of the signed-in user's own list. */
export type MySubmission = Awaited<ReturnType<typeof getMySubmissions>>[number]

/** A row of the admin inbox: a `MySubmission` plus who sent it. */
export type InboxSubmission = Awaited<ReturnType<typeof getAdminInbox>>[number]

/** One submission with its files, normalised so both tables read the same. */
export type Submission = NonNullable<Awaited<ReturnType<typeof getSubmission>>>
export type SubmissionFile = Submission["files"][number]

/** Who a list or pill is for: the author, or the team reviewing it. */
export type Audience = "user" | "admin"

/** What the form has picked. Photos, a video and documents are mutually exclusive. */
export type SubmissionMedia = {
  kind: "image" | "video" | "document"
  files: File[]
}
