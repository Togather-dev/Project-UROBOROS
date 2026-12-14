import { useState, type ReactNode } from "react"
import { Icon } from "@iconify/react"

import { UserAvatar } from "@/components/common/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { IconTile } from "@/features/configuration/components/list-card"
import { LoadError } from "@/features/configuration/components/load-error"
import { TabToolbar } from "@/features/configuration/components/tab-toolbar"
import { useFamilies } from "@/features/configuration/hooks/use-families"
import type {
  FamilyGroup,
  FamilyMember,
} from "@/features/configuration/types/configuration.types"
import { useDebounce } from "@/hooks/use-debounce"
import { useInView } from "@/hooks/use-in-view"
import { fullName } from "@/lib/format"

/** "Santos Family", from the first parent; falls back to any member. */
function familyTitle(family: FamilyGroup) {
  const anchor =
    family.members.find((member) => member.type === "Parent") ??
    family.members[0]
  const lastName = anchor?.last_name?.trim()
  return lastName ? `${lastName} Family` : "Family"
}

/**
 * Read-only directory of every family in the caller's scope. Members are
 * edited only by their own household, so there are no actions here.
 */
export function FamiliesTab() {
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search.trim())
  const {
    data,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useFamilies(debouncedSearch)

  const sentinelRef = useInView<HTMLDivElement>(
    () => {
      if (hasNextPage && !isFetchingNextPage) fetchNextPage()
    },
    { enabled: Boolean(hasNextPage) }
  )

  const families = data?.pages.flatMap((page) => page.data ?? []) ?? []
  const total = data?.pages[0]?.total_families

  return (
    <div className="flex flex-col gap-4">
      <TabToolbar
        search={{
          value: search,
          onChange: setSearch,
          placeholder: "Search by member name",
          label: "Search families by member name",
        }}
        count={
          total === undefined
            ? undefined
            : `${total} ${total === 1 ? "family" : "families"}`
        }
      />

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-56 w-full rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <LoadError title="Couldn't load families" onRetry={() => refetch()} />
      ) : families.length === 0 ? (
        <Empty className="border border-brand-outline bg-white">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon icon="mingcute:home-4-line" />
            </EmptyMedia>
            <EmptyTitle>No families found</EmptyTitle>
            <EmptyDescription>
              {debouncedSearch
                ? "Try a different name."
                : "Families appear here once parishioners add them."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {families.map((family) => (
            <li key={family.family_id} className="flex">
              <FamilyCard family={family} />
            </li>
          ))}
        </ul>
      )}

      <div ref={sentinelRef} className="flex justify-center">
        {isFetchingNextPage && <Spinner className="text-primary" />}
        {hasNextPage && !isFetchingNextPage && (
          <Button variant="outline" onClick={() => fetchNextPage()}>
            Load more
          </Button>
        )}
      </div>
    </div>
  )
}

function FamilyCard({ family }: { family: FamilyGroup }) {
  const parents = family.members.filter((member) => member.type === "Parent")
  const children = family.members.filter((member) => member.type === "Child")

  return (
    <article className="flex w-full flex-col gap-4 rounded-2xl border border-brand-outline bg-white p-4 shadow-card">
      <header className="flex items-start gap-3">
        <IconTile icon="mingcute:home-4-line" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="truncate font-semibold text-primary capitalize">
            {familyTitle(family)}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary">
              {family.member_count}{" "}
              {family.member_count === 1 ? "member" : "members"}
            </Badge>
            {family.has_duplicates && (
              <Badge variant="outline">
                <Icon icon="mingcute:warning-line" aria-hidden="true" />
                Possible duplicate
              </Badge>
            )}
          </div>
        </div>
      </header>

      <Separator className="bg-brand-outline" />

      <MemberSection label="Parents / Guardians" isEmpty={!parents.length}>
        <ul className="flex flex-col gap-3">
          {parents.map((parent) => (
            <li key={parent.id} className="flex items-center gap-3">
              <UserAvatar person={parent} />
              <div className="flex min-w-0 flex-col">
                <span className="flex min-w-0 items-center gap-1.5 font-medium text-primary capitalize">
                  <span className="truncate">
                    {fullName(parent, "Unnamed")}
                  </span>
                  <DuplicateMark member={parent} />
                </span>
                {parent.mobile_number ? (
                  <a
                    href={`tel:${parent.mobile_number}`}
                    className="flex w-fit items-center gap-1 text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
                  >
                    <Icon icon="mingcute:phone-line" aria-hidden="true" />
                    {parent.mobile_number}
                  </a>
                ) : (
                  <span className="text-sm text-muted-foreground">
                    No contact number
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </MemberSection>

      <MemberSection label="Children" isEmpty={!children.length}>
        <ul className="flex flex-wrap gap-2">
          {children.map((child) => (
            <li
              key={child.id}
              className="flex items-center gap-1.5 rounded-full border border-brand-outline bg-brand-surface py-1 pr-3 pl-1 text-sm text-primary capitalize"
            >
              <UserAvatar person={child} size="sm" />
              {fullName(child, "Unnamed")}
              <DuplicateMark member={child} />
            </li>
          ))}
        </ul>
      </MemberSection>
    </article>
  )
}

function MemberSection({
  label,
  isEmpty,
  children,
}: {
  label: string
  isEmpty: boolean
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-2">
      <h4 className="text-xs font-semibold tracking-wide text-primary/70 uppercase">
        {label}
      </h4>
      {isEmpty ? (
        <p className="text-sm text-muted-foreground">None listed.</p>
      ) : (
        children
      )}
    </section>
  )
}

function DuplicateMark({ member }: { member: FamilyMember }) {
  if (!member.is_possible_duplicate) return null
  return (
    <span
      className="inline-flex shrink-0 text-amber-600"
      title="Possible duplicate"
    >
      <Icon icon="mingcute:warning-line" aria-hidden="true" />
      <span className="sr-only">(possible duplicate)</span>
    </span>
  )
}
