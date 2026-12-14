import type { ReactNode } from "react"
import { Icon } from "@iconify/react"

import { cn } from "@/lib/utils"

interface SubmissionsSplitViewProps {
  hasSelection: boolean
  /** Above the list: counts, filters. */
  listHeader: ReactNode
  list: ReactNode
  detail: ReactNode
  /** Shown on the right when nothing is open. */
  placeholder: string
}

/**
 * Master/detail like Ministries: the list on the left, the open submission on
 * the right. Below `lg` only one pane shows at a time.
 */
export function SubmissionsSplitView({
  hasSelection,
  listHeader,
  list,
  detail,
  placeholder,
}: SubmissionsSplitViewProps) {
  return (
    <>
      <aside
        aria-label="Submissions"
        className={cn(
          "flex min-h-0 w-full flex-col lg:w-[26rem] lg:shrink-0 lg:border-r lg:border-brand-outline",
          hasSelection && "hidden lg:flex"
        )}
      >
        <div className="flex shrink-0 flex-col gap-4 border-b border-brand-outline p-4">
          {listHeader}
        </div>
        <div className="relative min-h-0 flex-1 overflow-y-auto p-4">
          {list}
        </div>
      </aside>

      <div
        className={cn(
          "min-h-0 min-w-0 flex-1",
          hasSelection ? "flex flex-col" : "hidden lg:flex"
        )}
      >
        {hasSelection ? (
          detail
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-brand-tint text-primary">
              <Icon icon="mingcute:mail-open-line" className="size-8" />
            </span>
            <p className="text-lg font-semibold tracking-wide text-primary/40 uppercase">
              {placeholder}
            </p>
          </div>
        )}
      </div>
    </>
  )
}
