import { Icon } from "@iconify/react"
import { Link } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import {
  ActionMenu,
  ActionMenuItem,
} from "@/features/ministries/components/action-menu"
import type {
  FormStatus,
  MinistryForm,
} from "@/features/ministries/forms/types/form.types"
import { FORM_STATUS_LABELS } from "@/features/ministries/forms/utils/form.utils"
import { formPaths } from "@/features/ministries/forms/utils/form-paths"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

export type FormAction =
  "edit" | "publish" | "close" | "share" | "responses" | "delete"

const STATUS_BADGE: Record<FormStatus, string> = {
  open: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  draft: "bg-brand-tint text-primary ring-1 ring-brand-outline",
  closed: "bg-muted text-muted-foreground ring-1 ring-border",
}

interface FormCardProps {
  form: MinistryForm
  ministryId: string
  /** Shows the manage menu (mirrors `can_manage_form`). */
  canManage: boolean
  onAction: (action: FormAction, form: MinistryForm) => void
}

/** One form in the Forms tab. Opening it goes to the answer page. */
export function FormCard({
  form,
  ministryId,
  canManage,
  onAction,
}: FormCardProps) {
  const closed = form.status === "closed"

  return (
    <li
      className={cn(
        "flex items-center gap-2 rounded-xl border border-brand-outline bg-white p-1.5 pr-2 shadow-card transition-colors hover:border-primary/30",
        closed && "bg-white/70"
      )}
    >
      <Link
        to={formPaths.answer(ministryId, form.id)}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-primary",
            closed && "opacity-60"
          )}
        >
          <Icon icon="mingcute:file-list-2-line" className="size-5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            className={cn(
              "truncate font-medium text-primary",
              closed && "text-primary/60"
            )}
          >
            {form.title}
          </span>
          {form.description && (
            <span className="truncate text-xs text-muted-foreground">
              {form.description}
            </span>
          )}
          <span className="text-xs text-muted-foreground">
            Created {formatDate(form.created_at)}
          </span>
        </span>
        <Badge
          className={cn(
            "h-6 shrink-0 px-2.5 text-[11px] font-semibold",
            STATUS_BADGE[form.status]
          )}
        >
          {FORM_STATUS_LABELS[form.status]}
        </Badge>
      </Link>

      {canManage && (
        <ActionMenu trigger="more" label={`Manage ${form.title}`} title="Form">
          <ActionMenuItem
            icon="mingcute:edit-2-line"
            title="Edit"
            description="Change its questions and pages"
            onClick={() => onAction("edit", form)}
          />
          {form.status === "open" ? (
            <ActionMenuItem
              icon="mingcute:lock-line"
              title="Close"
              description="Stop members from answering it"
              onClick={() => onAction("close", form)}
            />
          ) : (
            <ActionMenuItem
              icon="mingcute:send-line"
              title={form.status === "draft" ? "Publish" : "Reopen"}
              description="Let members see and answer it"
              onClick={() => onAction("publish", form)}
            />
          )}
          {!closed && (
            <ActionMenuItem
              icon="mingcute:share-forward-line"
              title="Share"
              description="Choose who can see this form"
              onClick={() => onAction("share", form)}
            />
          )}
          {form.status !== "draft" && (
            <ActionMenuItem
              icon="mingcute:chart-bar-line"
              title="Responses"
              description="See what people answered"
              onClick={() => onAction("responses", form)}
            />
          )}
          <ActionMenuItem
            icon="mingcute:delete-2-line"
            title="Delete form…"
            description="Removes it with all its responses"
            destructive
            onClick={() => onAction("delete", form)}
          />
        </ActionMenu>
      )}
    </li>
  )
}
