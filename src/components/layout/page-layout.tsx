import { AppText } from "@/components/common/AppText"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

interface PageLayoutProps {
  title: string
  description?: string
  actions?: ReactNode
  /** Extra classes for the scrollable content area. */
  contentClassName?: string
  children: ReactNode
}

export default function PageLayout({
  title,
  description,
  actions,
  contentClassName,
  children,
}: PageLayoutProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-center justify-between border-b border-border">
        <div className="p-4 md:px-8 md:py-6">
          <AppText variant="title">{title}</AppText>

          {description && (
            <AppText variant="description">{description}</AppText>
          )}
        </div>

        {actions && <div className="shrink-0">{actions}</div>}
      </header>

      <section
        className={cn(
          "min-h-0 flex-1 overflow-y-auto p-4 md:p-8",
          contentClassName
        )}
      >
        {children}
      </section>
    </div>
  )
}
