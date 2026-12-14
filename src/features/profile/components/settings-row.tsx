import type { ReactNode } from "react"
import { Icon } from "@iconify/react"
import { Link } from "react-router-dom"

import { cn } from "@/lib/utils"

type RowContentProps = {
  icon: string
  title: string
  subtitle?: ReactNode
  destructive?: boolean
}

type SettingsRowProps = RowContentProps & {
  /** Opens a page. */
  to?: string
  /** Opens a dialog or runs an action. */
  onClick?: () => void
  /** Shown before the chevron: a count, a badge. */
  trailing?: ReactNode
  disabled?: boolean
}

const ROW =
  "flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left outline-none transition-colors hover:bg-brand-surface focus-visible:bg-brand-surface focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-60"

/** One tappable settings row: icon tile, title, subtitle, chevron. */
export function SettingsRow({
  to,
  onClick,
  trailing,
  disabled,
  ...content
}: SettingsRowProps) {
  const inner = (
    <>
      <RowContent {...content} />
      {trailing}
      <Icon
        icon="mingcute:right-line"
        className="size-5 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
    </>
  )

  return (
    <li>
      {to ? (
        <Link to={to} className={ROW}>
          {inner}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          className={ROW}
        >
          {inner}
        </button>
      )}
    </li>
  )
}

/** A row whose control sits at the end, e.g. a switch; the row itself isn't a button. */
export function SettingsControlRow({
  control,
  ...content
}: RowContentProps & { control: ReactNode }) {
  return (
    <li className="flex min-h-16 items-center gap-3 px-4 py-3">
      <RowContent {...content} />
      {control}
    </li>
  )
}

function RowContent({ icon, title, subtitle, destructive }: RowContentProps) {
  return (
    <>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          destructive
            ? "bg-destructive/10 text-destructive"
            : "bg-brand-tint text-primary"
        )}
      >
        <Icon icon={icon} className="size-5" aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            "font-medium",
            destructive ? "text-destructive" : "text-primary"
          )}
        >
          {title}
        </span>
        {subtitle && (
          <span className="text-sm text-muted-foreground">{subtitle}</span>
        )}
      </span>
    </>
  )
}
