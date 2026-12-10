import { AppText } from "@/components/common/AppText"
import { Icon } from "@iconify/react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

interface PageLayoutProps {
  title: string
  description?: string
  actions?: ReactNode
  /** A back arrow before the title, for pages opened from another page. */
  back?: { to: string; label: string }
  /** Extra classes for the scrollable content area. */
  contentClassName?: string
  children: ReactNode
}

export default function PageLayout({
  title,
  description,
  actions,
  back,
  contentClassName,
  children,
}: PageLayoutProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-center justify-between border-b border-border">
        <div className="flex min-w-0 items-center gap-2 p-4 md:gap-3 md:px-8 md:py-6">
          {back && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={back.label}
              className="-ml-2 shrink-0"
              render={<Link to={back.to} />}
              nativeButton={false}
            >
              <Icon icon="mingcute:left-line" className="size-5" />
            </Button>
          )}
          <div className="min-w-0">
            <AppText variant="title" className="truncate">
              {title}
            </AppText>

            {description && (
              <AppText variant="description">{description}</AppText>
            )}
          </div>
        </div>

        {actions && <div className="shrink-0">{actions}</div>}
      </header>

      <section
        className={cn(
          // `relative` keeps Base UI's hidden inputs (radios, checkboxes,
          // switches: absolute, no offsets) inside this scroll area; without
          // it they escape it and stretch the whole document.
          "relative min-h-0 flex-1 overflow-y-auto p-4 md:p-8",
          contentClassName
        )}
      >
        {children}
      </section>
    </div>
  )
}
