import type {
  FeedbackStatus,
  FeedbackWithFiles,
} from "@/features/feedbacks/types/feedbacks.types"
import { supabase } from "@/lib/supabase"

export async function getFeedbacks(
  status: FeedbackStatus
): Promise<FeedbackWithFiles[]> {
  let query = supabase
    .from("feedbacks")
    .select(
      "id, created_at, updated_at, user_id, name, email, subject, description, status, feedback_files(id, created_at, feedback_id, name, url)"
    )
    .order("created_at", { ascending: false })

  if (status !== "all") {
    query = query.eq("status", status)
  }

  const { data, error } = await query

  if (error) throw error

  return data
}
