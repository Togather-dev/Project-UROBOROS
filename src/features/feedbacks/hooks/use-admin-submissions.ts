import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"
import { feedbackKeys } from "@/features/feedbacks/hooks/feedback-keys"
import {
  getAdminInbox,
  getAdminInboxCounts,
  getSubmissionSubmitter,
  SUBMISSIONS_PAGE_SIZE,
  updateSubmission,
  type UpdateSubmissionInput,
} from "@/features/feedbacks/services/submissions.service"
import type {
  InboxSubmission,
  SubmissionKind,
} from "@/features/feedbacks/types/submission.types"
import { getErrorMessage } from "@/lib/errors"
import { getNextPageParam } from "@/lib/pagination"

/** Paginated inbox, newest first. Omit `kind` for both tables. */
export function useAdminInbox(kind?: SubmissionKind, enabled = true) {
  return useInfiniteQuery({
    queryKey: feedbackKeys.inbox(kind),
    queryFn: ({ pageParam }) => getAdminInbox({ kind, page: pageParam }),
    initialPageParam: 0,
    getNextPageParam: getNextPageParam<InboxSubmission>(SUBMISSIONS_PAGE_SIZE),
    enabled,
  })
}

/** Per-status counts behind the New / In Review / Completed tiles. */
export function useAdminInboxCounts(kind?: SubmissionKind, enabled = true) {
  return useQuery({
    queryKey: feedbackKeys.counts(kind),
    queryFn: () => getAdminInboxCounts(kind),
    enabled,
  })
}

/** The account behind a submission. Disabled for a guest, who has none. */
export function useSubmissionSubmitter(
  kind: SubmissionKind,
  id: string,
  enabled: boolean
) {
  return useQuery({
    queryKey: feedbackKeys.submitter(kind, id),
    queryFn: () => getSubmissionSubmitter(kind, id),
    enabled,
  })
}

/** Saves status and reply together; the DB sends the author one notification. */
export function useUpdateSubmission() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: UpdateSubmissionInput) => updateSubmission(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feedbackKeys.all })
      toast.add({ type: "success", description: "Saved." })
    },
    onError: (error) =>
      toast.add({ type: "error", description: getErrorMessage(error) }),
  })
}
