import type { Database } from "@/types/database"

export type PersistedFeedbackStatus =
  Database["public"]["Enums"]["feedback_status"]

export type FeedbackStatus = "all" | PersistedFeedbackStatus

export type Feedback = Database["public"]["Tables"]["feedbacks"]["Row"]

export type FeedbackFile = Pick<
  Database["public"]["Tables"]["feedback_files"]["Row"],
  "id" | "created_at" | "feedback_id" | "name" | "url"
>

/** The columns `getFeedbacks` selects, keep in step with its select string. */
export type FeedbackWithFiles = Pick<
  Feedback,
  | "id"
  | "created_at"
  | "updated_at"
  | "user_id"
  | "name"
  | "email"
  | "subject"
  | "description"
  | "status"
> & {
  feedback_files: FeedbackFile[]
}
