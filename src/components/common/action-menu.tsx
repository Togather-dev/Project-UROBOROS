import type { ReactNode } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

interface ActionMenuProps {
  /** Accessible name of the trigger, e.g. "Manage Choir". */
  label: string
  /** Small heading at the top of the menu, e.g. "Manage group". */
  title: string
  /**
   * `settings`: outlined gear, for a page header (ministry, group).
   * `more`: quiet ⋯, for a row or card in a list.
   */
  trigger: "settings" | "more"
  children: ReactNode
  className?: string
}

/**
 * The one menu style used across Ministries and Events: a titled list of actions, each
 * with an icon tile and a short explanation. Destructive actions go last.
 */
export function ActionMenu({
  label,
  title,
  trigger,
  children,
  className,
}: ActionMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          trigger === "settings" ? (
            <Button
              variant="outline"
              size="icon-lg"
              aria-label={label}
              className={cn(
                "shrink-0 border-brand-outline bg-white text-primary shadow-xs hover:bg-brand-surface aria-expanded:bg-brand-surface",
                className
              )}
            />
          ) : (
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label={label}
              className={cn(
                "shrink-0 text-muted-foreground hover:bg-brand-surface hover:text-primary aria-expanded:bg-brand-surface aria-expanded:text-primary",
                className
              )}
            />
          )
        }
      >
        <Icon
          icon={
            trigger === "settings"
              ? "mingcute:settings-3-line"
              : "mingcute:more-2-fill"
          }
          className="size-5"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="w-72 p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2.5 pt-1.5 pb-2">
            {title}
          </DropdownMenuLabel>
          {children}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface ActionMenuItemProps {
  icon: string
  title: string
  description: string
  destructive?: boolean
  onClick: () => void
}

export function ActionMenuItem({
  icon,
  title,
  description,
  destructive,
  onClick,
}: ActionMenuItemProps) {
  return (
    // Brand colours on hover instead of the neutral accent; the description
    // stays lighter through opacity, which the hover colour doesn't reset.
    <DropdownMenuItem
      variant={destructive ? "destructive" : "default"}
      onClick={onClick}
      className="items-start gap-3 rounded-lg px-2.5 py-2 text-primary focus:bg-brand-surface not-data-[variant=destructive]:focus:**:text-primary"
    >
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg",
          destructive
            ? "bg-destructive/10 text-destructive"
            : "bg-brand-tint text-primary"
        )}
      >
        <Icon icon={icon} className="size-4" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-medium">{title}</span>
        <span className="text-xs whitespace-normal opacity-70">
          {description}
        </span>
      </span>
    </DropdownMenuItem>
  )
}
