import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { updateFeedbackStatus } from "@/features/feedbacks/services/updateFeedbackStatus"

export function useUpdateFeedbackStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateFeedbackStatus,
    onSuccess: async (feedback) => {
      await queryClient.invalidateQueries({ queryKey: ["feedbacks"] })
      toast.add({
        title: "Feedback updated",
        description: `Marked as ${feedback.status}.`,
        type: "success",
      })
    },
    onError: (error) => {
      toast.add({
        title: "Unable to update feedback",
        description: error.message,
        type: "error",
      })
    },
  })
}
