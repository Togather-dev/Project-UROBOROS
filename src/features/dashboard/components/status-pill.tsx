import type { ReactNode } from "react"
import { Icon } from "@iconify/react"

import type { PillTone } from "@/features/dashboard/utils/dashboard.utils"
import { cn } from "@/lib/utils"

const TONES: Record<PillTone, string> = {
  neutral: "bg-brand-surface text-primary ring-brand-outline",
  warning: "bg-amber-50 text-amber-800 ring-amber-200",
  cancelled: "bg-destructive/10 text-destructive ring-destructive/20",
}

interface StatusPillProps {
  tone: PillTone
  icon: string
  children: ReactNode
}

/** A state in a few words, always with an icon so it never relies on colour. */
export function StatusPill({ tone, icon, children }: StatusPillProps) {
  return (
    <span
      className={cn(
        // Two lines when there isn't room, as on a phone's tiles.
        "inline-flex min-h-6 items-center gap-1 rounded-xl px-2 py-0.5 text-sm leading-tight font-semibold ring-1",
        TONES[tone]
      )}
    >
      <Icon icon={icon} className="size-4 shrink-0" aria-hidden />
      {children}
    </span>
  )
}
