import { useId, type ReactNode } from "react"
import { Icon } from "@iconify/react"

import { cn } from "@/lib/utils"

interface DashboardCardProps {
  title: string
  icon: string
  /** One quiet line under the title. */
  subtitle?: ReactNode
  /** A count beside the title, e.g. how many things are waiting. */
  count?: number
  /** A link or button at the end of the header, e.g. "See all". */
  action?: ReactNode
  /** The section's anchor, for the headline tiles to scroll to. */
  id?: string
  /**
   * When a tile opens the section, light up the items inside rather than the
   * card: they style themselves with `group-data-[spotlight]/section:`.
   */
  highlightItems?: boolean
  children: ReactNode
  className?: string
}

/** One titled section of the dashboard. */
export function DashboardCard({
  title,
  icon,
  subtitle,
  count,
  action,
  id,
  highlightItems = false,
  children,
  className,
}: DashboardCardProps) {
  const headingId = useId()

  return (
    // Focusable so a tile can move focus here; `data-spotlight` comes from
    // `openSection` for a moment after a tile is clicked.
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={headingId}
      className={cn(
        "group/section flex min-w-0 scroll-mt-4 flex-col gap-4 rounded-3xl border border-brand-outline bg-white p-4 transition-all duration-300 outline-none hover:shadow-card md:p-5",
        !highlightItems &&
          "data-[spotlight]:border-primary data-[spotlight]:ring-4 data-[spotlight]:ring-primary/20",
        className
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {/* Hidden on phones, where the title needs the width. */}
          <span
            className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-primary sm:flex"
            aria-hidden
          >
            <Icon icon={icon} className="size-5" />
          </span>
          <div className="flex min-w-0 flex-col">
            <h2
              id={headingId}
              className="flex items-center gap-2 text-lg leading-tight font-bold text-primary"
            >
              {title}
              {count !== undefined && count > 0 && (
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-2 text-sm font-semibold text-primary-foreground tabular-nums">
                  {count}
                </span>
              )}
            </h2>
            {subtitle && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </header>
      {children}
    </section>
  )
}
