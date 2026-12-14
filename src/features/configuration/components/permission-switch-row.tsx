import type { ReactNode } from "react"

import { Switch } from "@/components/ui/switch"
import { ListCardRow } from "@/features/configuration/components/list-card"
import { PermissionLock } from "@/features/configuration/components/permission-view"
import { cn } from "@/lib/utils"

interface PermissionSwitchRowProps {
  name: string
  description?: string | null
  value: boolean
  /** Read-only: a lock replaces the switch. */
  locked: boolean
  /** Edited and not saved yet. */
  dirty: boolean
  /** While a save is in flight. */
  disabled: boolean
  onChange: (value: boolean) => void
  /** A line under the row, e.g. "Set just for …" with a Reset. */
  note?: ReactNode
}

/** One permission with its switch, inside a module's `ListCard`. */
export function PermissionSwitchRow({
  name,
  description,
  value,
  locked,
  dirty,
  disabled,
  onChange,
  note,
}: PermissionSwitchRowProps) {
  const text = (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="flex items-center gap-1.5 font-medium text-primary">
        {dirty && (
          <span
            className="size-1.5 shrink-0 rounded-full bg-amber-500"
            aria-hidden="true"
          />
        )}
        {name}
        {dirty && <span className="sr-only">(unsaved)</span>}
      </span>
      {description && (
        <span className="text-sm text-muted-foreground">{description}</span>
      )}
    </span>
  )

  return (
    <ListCardRow
      className={cn("flex-col items-stretch gap-0 p-0", dirty && "bg-amber-50")}
    >
      {locked ? (
        <div className="flex items-center gap-3 px-4 py-3">
          {text}
          <span className="text-sm text-muted-foreground">
            {value ? "On" : "Off"}
          </span>
          <PermissionLock />
        </div>
      ) : (
        // The whole row toggles the switch.
        <label
          className={cn(
            "flex items-center gap-3 px-4 py-3",
            disabled ? "cursor-not-allowed" : "cursor-pointer"
          )}
        >
          {text}
          <Switch
            checked={value}
            disabled={disabled}
            onCheckedChange={(checked) => onChange(checked)}
          />
        </label>
      )}
      {/* Outside the label, so a button in it doesn't toggle the switch. */}
      {note && <div className="-mt-2 px-4 pb-3">{note}</div>}
    </ListCardRow>
  )
}
