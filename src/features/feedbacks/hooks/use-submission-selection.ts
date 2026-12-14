import { useSearchParams } from "react-router-dom"

import type {
  SubmissionKind,
  SubmissionTab,
} from "@/features/feedbacks/types/submission.types"
import { parseKind, parseTab } from "@/features/feedbacks/utils/submissions"

/**
 * The list's tab (`?tab=`) and the open submission (`?kind=&id=`), kept in
 * the URL so a submission can be linked to and Back works.
 */
export function useSubmissionSelection() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = parseTab(searchParams.get("tab"))
  const kind = parseKind(searchParams.get("kind"))
  const id = kind ? searchParams.get("id") : null

  return {
    tab,
    kind,
    id,
    hasSelection: Boolean(kind && id),
    setTab: (next: SubmissionTab) =>
      setSearchParams((params) => {
        if (next === "all") params.delete("tab")
        else params.set("tab", next)
        return params
      }),
    select: (next: { kind: SubmissionKind; id: string } | null) =>
      setSearchParams((params) => {
        params.delete("kind")
        params.delete("id")
        if (next) {
          params.set("kind", next.kind)
          params.set("id", next.id)
        }
        return params
      }),
  }
}
