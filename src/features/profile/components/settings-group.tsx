import type { ReactNode } from "react"
import { useId } from "react"

import { cn } from "@/lib/utils"

interface SettingsGroupProps {
  title: string
  /** One line under the title, e.g. what the switches control. */
  description?: string
  children: ReactNode
  className?: string
}

/** A titled card of settings rows, as v2's section label + settings card. */
export function SettingsGroup({
  title,
  description,
  children,
  className,
}: SettingsGroupProps) {
  const id = useId()

  return (
    <section
      aria-labelledby={id}
      className={cn("flex flex-col gap-2", className)}
    >
      <div className="px-1">
        <h2
          id={id}
          className="text-sm font-semibold tracking-wide text-primary/70 uppercase"
        >
          {title}
        </h2>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      <ul className="divide-y divide-brand-outline overflow-hidden rounded-2xl border border-brand-outline bg-white shadow-card">
        {children}
      </ul>
    </section>
  )
}
