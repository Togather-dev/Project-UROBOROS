import { useQuery } from "@tanstack/react-query"

import { getFeedbacks } from "@/features/feedbacks/services/getFeedbacks"
import type { FeedbackStatus } from "@/features/feedbacks/types/feedbacks.types"

export const feedbacksQueryKey = (status: FeedbackStatus) =>
  ["feedbacks", status] as const

export function useFeedbacks(status: FeedbackStatus) {
  return useQuery({
    queryKey: feedbacksQueryKey(status),
    queryFn: () => getFeedbacks(status),
  })
}
