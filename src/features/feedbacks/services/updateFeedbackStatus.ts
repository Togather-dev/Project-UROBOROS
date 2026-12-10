import type { PersistedFeedbackStatus } from "@/features/feedbacks/types/feedbacks.types"
import { supabase } from "@/lib/supabase"

export interface UpdateFeedbackStatusInput {
  feedbackId: string
  status: PersistedFeedbackStatus
}

export async function updateFeedbackStatus({
  feedbackId,
  status,
}: UpdateFeedbackStatusInput) {
  const { data, error } = await supabase
    .from("feedbacks")
    .update({ status })
    .eq("id", feedbackId)
    .select("id, status")
    .single()

  if (error) throw error

  return data
}
