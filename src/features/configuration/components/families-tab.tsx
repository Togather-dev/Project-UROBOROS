import { useState } from "react"
import { Icon } from "@iconify/react"

import { UserAvatar } from "@/components/common/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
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
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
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
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <InputGroup className="h-9 rounded-full sm:max-w-xs">
          <InputGroupAddon>
            <Icon icon="mingcute:search-line" />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by member name"
            aria-label="Search families by member name"
          />
        </InputGroup>
        {total !== undefined && (
          <p className="text-xs text-muted-foreground sm:ml-auto">
            {total} {total === 1 ? "family" : "families"}
          </p>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <p className="rounded-xl border p-8 text-center text-sm text-destructive">
          Unable to load families.
        </p>
      ) : families.length === 0 ? (
        <Empty className="border">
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
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {families.map((family) => (
            <FamilyCard key={family.family_id} family={family} />
          ))}
        </div>
      )}

      <div ref={sentinelRef} className="flex justify-center">
        {isFetchingNextPage && <Spinner className="text-primary" />}
        {hasNextPage && !isFetchingNextPage && (
          <Button variant="ghost" size="sm" onClick={() => fetchNextPage()}>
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
    <Card className="shadow-card ring-0">
      <CardHeader>
        <CardTitle>{familyTitle(family)}</CardTitle>
        <CardDescription>
          {family.member_count}{" "}
          {family.member_count === 1 ? "member" : "members"}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <MemberList label="Parents / Guardians" members={parents} showContact />
        <MemberList label="Children" members={children} />
      </CardContent>
    </Card>
  )
}

function MemberList({
  label,
  members,
  showContact = false,
}: {
  label: string
  members: FamilyMember[]
  showContact?: boolean
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </h3>
      {members.length === 0 ? (
        <p className="text-sm text-muted-foreground">None listed.</p>
      ) : (
        <ItemGroup className="gap-1">
          {members.map((member) => (
            <Item key={member.id} size="sm" className="px-0 py-1">
              <ItemMedia>
                <UserAvatar person={member} size="sm" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="capitalize">
                  {fullName(member, "Unnamed")}
                  {member.is_possible_duplicate && (
                    <Badge variant="outline">Possible duplicate</Badge>
                  )}
                </ItemTitle>
                {showContact && (
                  <ItemDescription>
                    {member.mobile_number ?? "No contact number"}
                  </ItemDescription>
                )}
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      )}
    </section>
  )
}
