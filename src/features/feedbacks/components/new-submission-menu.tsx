import { useState } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SubmissionFormDialog } from "@/features/feedbacks/components/submission-form-dialog"
import type { SubmissionKind } from "@/features/feedbacks/types/submission.types"

/** "New" on My Submissions: send feedback or request a feature. */
export function NewSubmissionMenu() {
  const [kind, setKind] = useState<SubmissionKind>("feedback")
  const [open, setOpen] = useState(false)
  const start = (next: SubmissionKind) => {
    setKind(next)
    setOpen(true)
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button />}>
          <Icon icon="mingcute:add-line" />
          New
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={6} className="w-64 p-1.5">
          <DropdownMenuGroup>
            <DropdownMenuItem
              className="gap-3 rounded-lg px-2.5 py-2.5 text-primary focus:bg-brand-surface"
              onClick={() => start("feedback")}
            >
              <Icon icon="mingcute:chat-3-line" className="size-5" />
              Send Feedback
            </DropdownMenuItem>
            <DropdownMenuItem
              className="gap-3 rounded-lg px-2.5 py-2.5 text-primary focus:bg-brand-surface"
              onClick={() => start("feature_request")}
            >
              <Icon icon="mingcute:send-plane-line" className="size-5" />
              Request a Feature
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <SubmissionFormDialog kind={kind} open={open} onOpenChange={setOpen} />
    </>
  )
}
