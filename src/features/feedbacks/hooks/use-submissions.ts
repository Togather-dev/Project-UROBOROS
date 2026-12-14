import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { feedbackKeys } from "@/features/feedbacks/hooks/feedback-keys"
import {
  getMySubmissions,
  getSubmission,
  submitFeatureRequest,
  submitFeedback,
  SUBMISSIONS_PAGE_SIZE,
  type SubmitFeatureRequestInput,
  type SubmitFeedbackInput,
  type SubmitResult,
} from "@/features/feedbacks/services/submissions.service"
import type {
  MySubmission,
  SubmissionKind,
} from "@/features/feedbacks/types/submission.types"
import { getErrorMessage } from "@/lib/errors"
import { getNextPageParam } from "@/lib/pagination"

/** The signed-in user's own submissions, newest first. Omit `kind` for both. */
export function useMySubmissions(kind?: SubmissionKind) {
  const { user } = useAuth()

  return useInfiniteQuery({
    queryKey: feedbackKeys.mine(kind),
    queryFn: ({ pageParam }) => getMySubmissions({ kind, page: pageParam }),
    initialPageParam: 0,
    getNextPageParam: getNextPageParam<MySubmission>(SUBMISSIONS_PAGE_SIZE),
    enabled: Boolean(user),
  })
}

/**
 * One submission (own, or any in scope for an admin). Resolves to `null` for
 * a row that no longer exists; a missing kind or id never fires a request.
 */
export function useSubmission(kind: SubmissionKind | null, id: string | null) {
  return useQuery({
    queryKey: feedbackKeys.detail(kind, id),
    queryFn: () => getSubmission(kind!, id!),
    enabled: Boolean(kind && id),
  })
}

function useSubmit<TInput>(
  submit: (input: TInput & { userId: string }) => Promise<SubmitResult>,
  sentMessage: string
) {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: (input: TInput) => {
      if (!user) throw new Error("You need to be signed in to send this.")
      return submit({ ...input, userId: user.id })
    },
    onSuccess: ({ attachmentsFailed }) => {
      queryClient.invalidateQueries({ queryKey: feedbackKeys.all })
      if (attachmentsFailed) {
        toast.add({
          type: "warning",
          title: "Sent without attachments",
          description:
            "Your message was sent, but the files couldn't be uploaded.",
        })
      } else {
        toast.add({ type: "success", description: sentMessage })
      }
    },
    onError: (error) =>
      toast.add({ type: "error", description: getErrorMessage(error) }),
  })
}

export function useSubmitFeedback() {
  return useSubmit<Omit<SubmitFeedbackInput, "userId">>(
    submitFeedback,
    "Thanks! Your feedback was sent."
  )
}

export function useSubmitFeatureRequest() {
  return useSubmit<Omit<SubmitFeatureRequestInput, "userId">>(
    submitFeatureRequest,
    "Thanks! Your request was sent."
  )
}
