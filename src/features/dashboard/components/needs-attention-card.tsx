import { useState } from "react"
import { Icon } from "@iconify/react"
import { Link } from "react-router-dom"

import { DashboardCard } from "@/features/dashboard/components/dashboard-card"
import { MinistriesWithoutCoordinatorDialog } from "@/features/dashboard/components/ministries-without-coordinator-dialog"
import { useReturnFocus } from "@/features/dashboard/hooks/use-return-focus"
import type { DashboardMinistry } from "@/features/dashboard/types/dashboard.types"
import {
  attentionTotal,
  CLICKABLE_CARD,
  type AttentionRow,
} from "@/features/dashboard/utils/dashboard.utils"
import { AddCoordinatorsDialog } from "@/features/ministries/components/add-coordinators-dialog"
import { cn } from "@/lib/utils"

/** Links listed under a row before "and N more" or "See all". */
const MAX_LINKS = 3

const ROW_LINK =
  "-mx-2 flex min-h-11 items-center gap-2 rounded-xl px-2 py-1 text-sm outline-none hover:bg-brand-surface focus-visible:ring-3 focus-visible:ring-ring/50"

const MORE_LINK =
  "inline-flex min-h-9 items-center rounded-sm text-sm font-semibold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

interface NeedsAttentionCardProps {
  id?: string
  rows: AttentionRow[]
  className?: string
}

/**
 * A to-do list, most urgent first: only rows with something to do are
 * shown, so the card can reach "All caught up".
 */
export function NeedsAttentionCard({
  id,
  rows,
  className,
}: NeedsAttentionCardProps) {
  // Both dialogs belong to the card, not the row: the row goes once the last
  // ministry has a coordinator. The ministry is kept while the picker closes.
  const [listOpen, setListOpen] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [assigning, setAssigning] = useState<DashboardMinistry | null>(null)
  const { remember, finalFocus } = useReturnFocus()

  return (
    <DashboardCard
      id={id}
      title="To do"
      icon="mingcute:list-check-line"
      count={attentionTotal(rows)}
      subtitle={rows.length > 0 ? "Most urgent first" : "Everything is in hand"}
      highlightItems
      className={className}
    >
      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-brand-surface px-4 py-8 text-center">
          <span
            className="flex size-14 items-center justify-center rounded-full bg-white text-primary"
            aria-hidden
          >
            <Icon icon="mingcute:check-circle-fill" className="size-8" />
          </span>
          <p className="text-lg font-bold text-primary">All caught up</p>
          <p className="text-base text-foreground">
            There is nothing to do today.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {rows.map((row) => (
            <li key={row.key}>
              <AttentionItem
                row={row}
                onAssign={(ministry, button) => {
                  remember(button)
                  setAssigning(ministry)
                  setPickerOpen(true)
                }}
                onSeeAll={(button) => {
                  remember(button)
                  setListOpen(true)
                }}
              />
            </li>
          ))}
        </ul>
      )}

      <MinistriesWithoutCoordinatorDialog
        open={listOpen}
        onOpenChange={setListOpen}
        ministries={rows.flatMap((row) => row.ministries ?? [])}
        finalFocus={finalFocus}
      />
      {assigning && (
        <AddCoordinatorsDialog
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          ministryId={assigning.id}
          ministryName={assigning.name}
          finalFocus={finalFocus}
        />
      )}
    </DashboardCard>
  )
}

interface AttentionItemProps {
  row: AttentionRow
  /** Each gets the clicked button, for focus to return to. */
  onAssign: (ministry: DashboardMinistry, button: HTMLElement) => void
  onSeeAll: (button: HTMLElement) => void
}

function AttentionItem({ row, onAssign, onSeeAll }: AttentionItemProps) {
  // Lists without a page to continue on are short (forms) and shown whole.
  const links = row.links ?? []
  const shown = row.moreTo ? links.slice(0, MAX_LINKS) : links
  const more = links.length - shown.length
  const ministries = row.ministries ?? []

  const head = (
    <>
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold tabular-nums ring-1",
          row.urgent
            ? "bg-amber-50 text-amber-800 ring-amber-200"
            : "bg-brand-tint text-primary ring-brand-outline"
        )}
      >
        {row.count}
      </span>
      <span className="flex min-w-0 flex-1 items-start gap-1.5 text-base leading-snug font-semibold text-foreground">
        <Icon
          icon={row.icon}
          className="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden
        />
        <span>
          <span className="sr-only">{row.count} </span>
          {row.title}
        </span>
      </span>
    </>
  )

  // Lights up for a moment when the To do tile opens the section.
  const frame =
    "rounded-2xl border border-brand-outline bg-white transition-all duration-300 group-data-[spotlight]/section:bg-brand-surface group-data-[spotlight]/section:ring-3 group-data-[spotlight]/section:ring-primary/30"

  if (row.to) {
    return (
      <Link
        to={row.to}
        className={cn(
          frame,
          CLICKABLE_CARD,
          "group flex min-h-16 items-center gap-3 p-3"
        )}
      >
        {head}
        <Icon
          icon="mingcute:right-line"
          className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </Link>
    )
  }

  return (
    <div className={cn(frame, "flex flex-col gap-2 p-3")}>
      <div className="flex items-center gap-3">{head}</div>
      <ul className="flex flex-col gap-1 sm:pl-14">
        {shown.map((link) => (
          <li key={link.key}>
            <Link to={link.to} className={cn("group", ROW_LINK)}>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-primary">
                  {link.label}
                </span>
                {link.meta && (
                  <span className="block text-muted-foreground">
                    {link.meta}
                  </span>
                )}
              </span>
              <Icon
                icon="mingcute:right-line"
                className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </li>
        ))}
        {more > 0 && row.moreTo && (
          <li>
            <Link to={row.moreTo} className={MORE_LINK}>
              and {more} more
            </Link>
          </li>
        )}
        {ministries.slice(0, MAX_LINKS).map((ministry) => (
          <li key={ministry.id}>
            <button
              type="button"
              aria-label={`Add coordinator to ${ministry.name}`}
              onClick={(event) => onAssign(ministry, event.currentTarget)}
              className={cn(ROW_LINK, "w-[calc(100%+1rem)] text-left")}
            >
              <span className="min-w-0 flex-1 truncate font-semibold text-primary">
                {ministry.name}
              </span>
              <span className="flex shrink-0 items-center gap-1 font-semibold text-primary">
                <Icon icon="mingcute:add-line" className="size-4" aria-hidden />
                Add
              </span>
            </button>
          </li>
        ))}
        {ministries.length > MAX_LINKS && (
          <li>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={(event) => onSeeAll(event.currentTarget)}
              className={MORE_LINK}
            >
              See all {ministries.length}
            </button>
          </li>
        )}
      </ul>
    </div>
  )
}
