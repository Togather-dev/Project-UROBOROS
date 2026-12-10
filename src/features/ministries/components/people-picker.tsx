import { useMemo, useState } from "react"
import { Icon } from "@iconify/react"

import { UserAvatar } from "@/components/common/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import { ROLE_LABELS } from "@/constants/roles"
import type { PersonOption } from "@/features/ministries/types/ministry.types"
import { fullName } from "@/lib/format"
import { cn } from "@/lib/utils"

interface PeoplePickerProps {
  people: PersonOption[] | undefined
  isLoading?: boolean
  isError?: boolean
  selectedIds: ReadonlySet<string>
  onToggle: (id: string, selected: boolean) => void
  currentUserId?: string
  /** Shown when nobody is left to pick. */
  emptyText: string
  disabled?: boolean
  /**
   * `boxed`: a self-contained bordered list (inside a popover).
   * `flush`: fills a dialog body edge to edge; the dialog shows the count.
   */
  layout?: "boxed" | "flush"
  className?: string
}

/** Searchable checklist of people, used to pick coordinators and members. */
export function PeoplePicker({
  people,
  isLoading,
  isError,
  selectedIds,
  onToggle,
  currentUserId,
  emptyText,
  disabled,
  layout = "boxed",
  className,
}: PeoplePickerProps) {
  const flush = layout === "flush"
  const [search, setSearch] = useState("")
  // Whoever was picked when the list opened goes first. Frozen on mount, so
  // rows don't jump while ticking boxes.
  const [pickedFirst] = useState(() => new Set(selectedIds))

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const list = [...(people ?? [])].sort(
      (a, b) => Number(pickedFirst.has(b.id)) - Number(pickedFirst.has(a.id))
    )
    if (!query) return list
    return list.filter((person) =>
      fullName(person, "").toLowerCase().includes(query)
    )
  }, [people, search, pickedFirst])

  return (
    <div
      className={cn(
        "flex min-h-0 flex-col",
        flush ? "flex-1" : "gap-2",
        className
      )}
    >
      <div
        className={cn(
          "shrink-0",
          flush && "border-b border-brand-outline px-4 py-3 sm:px-6"
        )}
      >
        <InputGroup className="h-10 rounded-full bg-white">
          <InputGroupAddon>
            <Icon icon="mingcute:search-line" />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name"
            aria-label="Search people by name"
            disabled={disabled}
          />
          {search.trim() && people ? (
            <InputGroupAddon align="inline-end" className="text-xs">
              {filtered.length} of {people.length}
            </InputGroupAddon>
          ) : (
            !flush &&
            selectedIds.size > 0 && (
              <InputGroupAddon align="inline-end">
                <Badge variant="secondary">{selectedIds.size} selected</Badge>
              </InputGroupAddon>
            )
          )}
        </InputGroup>
      </div>

      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto",
          flush
            ? "px-2 py-2 sm:px-4"
            : "rounded-xl border border-brand-outline p-1"
        )}
      >
        {isLoading ? (
          <div className="flex flex-col gap-1" aria-busy="true">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2">
                <Skeleton className="size-4 rounded" />
                <Skeleton className="size-9 rounded-full" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-36" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <p className="p-8 text-center text-sm text-destructive">
            Unable to load people.
          </p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-brand-tint text-primary">
              <Icon
                icon={
                  search.trim()
                    ? "mingcute:search-line"
                    : "mingcute:user-3-line"
                }
                className="size-5"
              />
            </span>
            <p className="text-sm text-muted-foreground">
              {search.trim() ? "No one matches your search." : emptyText}
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {filtered.map((person) => {
              const checked = selectedIds.has(person.id)
              const checkboxId = `person-${person.id}`
              return (
                <li
                  key={person.id}
                  className="flex items-center gap-3 rounded-lg pl-3 transition-colors hover:bg-brand-surface has-data-checked:bg-brand-tint"
                >
                  {/* A sibling label, not a wrapper, so a click toggles once. */}
                  <Checkbox
                    id={checkboxId}
                    checked={checked}
                    disabled={disabled}
                    onCheckedChange={(value) => onToggle(person.id, value)}
                  />
                  <label
                    htmlFor={checkboxId}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2 pr-3"
                  >
                    <UserAvatar
                      person={person}
                      size={flush ? "lg" : "default"}
                    />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium text-primary">
                        {fullName(person)}
                        {person.id === currentUserId && (
                          <span className="font-normal text-muted-foreground">
                            {" "}
                            (You)
                          </span>
                        )}
                      </span>
                      {person.role && (
                        <span className="truncate text-xs text-muted-foreground">
                          {ROLE_LABELS[person.role]}
                        </span>
                      )}
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
