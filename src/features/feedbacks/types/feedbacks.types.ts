import type { Database } from "@/types/database"

export type PersistedFeedbackStatus =
  Database["public"]["Enums"]["feedback_status"]

export type FeedbackStatus = "all" | PersistedFeedbackStatus

export type Feedback = Database["public"]["Tables"]["feedbacks"]["Row"]

export type FeedbackFile = Database["public"]["Tables"]["feedback_files"]["Row"]

export type FeedbackWithFiles = Feedback & {
  feedback_files: FeedbackFile[]
}
