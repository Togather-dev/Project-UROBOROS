import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

interface PermissionSaveBarProps {
  changeCount: number
  /** Whose changes, e.g. "For Admin, Volunteer". */
  caption: string
  isSaving: boolean
  onDiscard: () => void
  onSave: () => void
}

/** Slides up under the editor while anything is unsaved. */
export function PermissionSaveBar({
  changeCount,
  caption,
  isSaving,
  onDiscard,
  onSave,
}: PermissionSaveBarProps) {
  if (changeCount === 0) return null

  return (
    <div className="sticky bottom-0 z-20 flex animate-in flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-brand-outline bg-white px-4 py-3 shadow-card duration-200 fade-in slide-in-from-bottom-4">
      <div className="min-w-0 flex-1 basis-full sm:basis-0">
        <div className="flex items-center gap-1.5">
          <span className="size-1.5 shrink-0 rounded-full bg-amber-500" />
          <span className="text-sm font-semibold text-primary">
            {changeCount} unsaved {changeCount === 1 ? "change" : "changes"}
          </span>
        </div>
        <p className="truncate text-xs text-muted-foreground">{caption}</p>
      </div>
      <div className="ml-auto flex gap-2">
        <Button variant="outline" disabled={isSaving} onClick={onDiscard}>
          <Icon icon="mingcute:back-2-line" />
          Discard
        </Button>
        <Button disabled={isSaving} onClick={onSave}>
          {isSaving ? <Spinner /> : <Icon icon="mingcute:check-line" />}
          Save changes
        </Button>
      </div>
    </div>
  )
}
