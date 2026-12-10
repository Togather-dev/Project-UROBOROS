import { useState } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import { MinistryRow } from "@/features/ministries/components/ministry-row"
import { useMinistrySections } from "@/features/ministries/hooks/use-ministries"
import type { Ministry } from "@/features/ministries/types/ministry.types"

/** Below this many ministries a search box is just clutter. */
const SEARCH_THRESHOLD = 6

interface MinistryListProps {
  /** The ministry open in the detail pane, or the open group's ministry. */
  activeMinistryId: string | null
  onSelectMinistry: (ministryId: string) => void
}

/**
 * The left pane: the user's ministries in sections. A ministry opens its
 * overview, where its groups are listed.
 */
export function MinistryList({
  activeMinistryId,
  onSelectMinistry,
}: MinistryListProps) {
  const { top, joined, canSeeAll, isPending, error, refetch } =
    useMinistrySections()
  const [search, setSearch] = useState("")

  if (isPending) {
    return (
      <div className="flex flex-col gap-3 p-4" aria-busy="true">
        <Skeleton className="h-4 w-40" />
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-15 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  // A failed refetch keeps the cached lists; only a load with nothing errors.
  if (error && top.length === 0 && joined.length === 0) {
    return (
      <Empty className="m-4 border border-brand-outline">
        <EmptyHeader>
          <EmptyTitle>Unable to load your ministries</EmptyTitle>
          <EmptyDescription>
            Check your connection and try again.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={refetch}>
            Try again
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  if (top.length === 0 && joined.length === 0) {
    return (
      <Empty className="m-4 border border-brand-outline">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon icon="mingcute:church-line" />
          </EmptyMedia>
          <EmptyTitle>No ministries yet</EmptyTitle>
          <EmptyDescription>
            {canSeeAll
              ? "Create the parish's first ministry to get started."
              : "Ministries you coordinate or belong to will appear here."}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  const showSearch = top.length + joined.length > SEARCH_THRESHOLD
  const query = showSearch ? search.trim().toLowerCase() : ""
  const matches = (ministry: Ministry) =>
    !query || ministry.ministry_name.toLowerCase().includes(query)
  const shownTop = top.filter(matches)
  const shownJoined = joined.filter(matches)

  const renderSection = (title: string, ministries: Ministry[]) => (
    <section aria-label={title} className="flex flex-col gap-2">
      <h2 className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
      {ministries.map((ministry) => (
        <MinistryRow
          key={ministry.id}
          ministry={ministry}
          selected={ministry.id === activeMinistryId}
          onSelect={() => onSelectMinistry(ministry.id)}
        />
      ))}
    </section>
  )

  return (
    <div className="flex flex-col gap-6 p-3 sm:p-4">
      {showSearch && (
        <InputGroup className="h-9 shrink-0 rounded-full bg-white">
          <InputGroupAddon>
            <Icon icon="mingcute:search-line" />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search ministries"
            aria-label="Search ministries"
          />
        </InputGroup>
      )}

      {shownTop.length > 0 &&
        renderSection(
          canSeeAll ? "All ministries" : "Ministries you coordinate",
          shownTop
        )}
      {shownJoined.length > 0 &&
        renderSection("Joined ministries", shownJoined)}
      {shownTop.length === 0 && shownJoined.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No ministries match “{search.trim()}”.
        </p>
      )}
    </div>
  )
}
