import { MinistryImage } from "@/features/ministries/components/ministry-image"
import { useCanManageMinistry } from "@/features/ministries/hooks/use-ministry-access"
import type { Ministry } from "@/features/ministries/types/ministry.types"
import {
  embeddedCount,
  plural,
} from "@/features/ministries/utils/ministry.utils"
import { cn } from "@/lib/utils"

interface MinistryRowProps {
  ministry: Ministry
  /** The ministry, or one of its groups, is open in the detail pane. */
  selected: boolean
  onSelect: () => void
}

/**
 * A ministry card in the left pane: opens the ministry's overview, where its
 * groups and management tools live.
 */
export function MinistryRow({
  ministry,
  selected,
  onSelect,
}: MinistryRowProps) {
  // Coordinators (and holders of ministries.manage) run its groups.
  const canManage = useCanManageMinistry(ministry.id)
  const groupCount = embeddedCount(ministry.groups)

  return (
    <div
      className={cn(
        "flex items-center gap-1 rounded-xl border border-brand-outline bg-white p-1.5 transition-colors",
        selected && "border-primary/20 bg-brand-tint"
      )}
    >
      <button
        type="button"
        aria-current={selected ? "page" : undefined}
        onClick={onSelect}
        className={cn(
          "flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          !selected && "hover:bg-brand-surface"
        )}
      >
        <MinistryImage path={ministry.image_url} />
        <span className="flex min-w-0 flex-col">
          <span
            className={cn(
              "truncate font-medium text-primary",
              selected && "font-semibold"
            )}
          >
            {ministry.ministry_name}
          </span>
          {/* Groups are hidden from non-members, so "0 groups" would mislead them. */}
          {(canManage || groupCount > 0) && (
            <span className="text-xs text-muted-foreground">
              {plural(groupCount, "group")}
            </span>
          )}
        </span>
      </button>
    </div>
  )
}
