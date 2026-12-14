import { useQuery } from "@tanstack/react-query"

import { feedbackKeys } from "@/features/feedbacks/hooks/feedback-keys"
import { SUBMISSION_BUCKET } from "@/features/feedbacks/schemas/submission.schema"
import type { SubmissionFile } from "@/features/feedbacks/types/submission.types"
import { createSignedUrls } from "@/lib/storage"

/** Links are signed for an hour; refetch a little before they would lapse. */
const SIGNED_URL_STALE_MS = 50 * 60 * 1000

export type LinkedFile = SubmissionFile & {
  /** Where to load it from, or `null` if it couldn't be resolved. */
  link: string | null
}

/**
 * Resolves each file to a URL it can be shown from. Legacy landing-page files
 * carry a public link already; files in the private bucket are signed here,
 * in one request, and cached under the submission.
 */
export function useSubmissionFileUrls(
  submissionId: string,
  files: SubmissionFile[]
) {
  const paths = files.flatMap((file) =>
    !file.url && file.storagePath ? [file.storagePath] : []
  )

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: feedbackKeys.fileUrls(submissionId),
    queryFn: () => createSignedUrls(SUBMISSION_BUCKET, paths),
    enabled: paths.length > 0,
    staleTime: SIGNED_URL_STALE_MS,
  })

  const linked: LinkedFile[] = files.map((file) => ({
    ...file,
    link:
      file.url ??
      (file.storagePath ? (data?.[file.storagePath] ?? null) : null),
  }))

  return { files: linked, isLoading, isError, refetch }
}
