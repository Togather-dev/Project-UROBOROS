import type { ComponentProps } from "react"
import { Icon } from "@iconify/react"

import { cn } from "@/lib/utils"

/** A white card of divided rows, as Profile's settings groups. */
export function ListCard({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      className={cn(
        "divide-y divide-brand-outline overflow-hidden rounded-2xl border border-brand-outline bg-white shadow-card",
        className
      )}
      {...props}
    />
  )
}

export function ListCardRow({ className, ...props }: ComponentProps<"li">) {
  return (
    <li
      className={cn("flex min-h-16 items-center gap-3 px-4 py-3", className)}
      {...props}
    />
  )
}

/** The brand-tinted square that leads a row or card header. */
export function IconTile({
  icon,
  className,
}: {
  icon: string
  className?: string
}) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-primary",
        className
      )}
    >
      <Icon icon={icon} className="size-5" aria-hidden="true" />
    </span>
  )
}
