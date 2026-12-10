import { useMemo, useState } from "react"
import { Icon } from "@iconify/react"

import { UserAvatar } from "@/components/common/UserAvatar"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { ROLE_LABELS } from "@/constants/roles"
import { PeoplePicker } from "@/features/ministries/components/people-picker"
import type { PersonOption } from "@/features/ministries/types/ministry.types"
import { fullName } from "@/lib/format"
import { cn } from "@/lib/utils"

interface SelectedPeopleProps {
  /** Everyone who can be picked; also supplies names for the selected list. */
  people: PersonOption[] | undefined
  isLoading?: boolean
  isError?: boolean
  selectedIds: string[]
  onChange: (ids: string[]) => void
  currentUserId?: string
  /** e.g. "Add coordinators". */
  addLabel: string
  /** Shown while nobody is picked. */
  emptyHint: string
  /** Shown in the picker when there's nobody to offer. */
  pickerEmptyText: string
  disabled?: boolean
  invalid?: boolean
}

/**
 * The people picked so far, always visible, with an "Add…" popover holding
 * the searchable checklist. Keeps the surrounding dialog to a single scroll.
 */
export function SelectedPeople({
  people,
  isLoading,
  isError,
  selectedIds,
  onChange,
  currentUserId,
  addLabel,
  emptyHint,
  pickerEmptyText,
  disabled,
  invalid,
}: SelectedPeopleProps) {
  const [open, setOpen] = useState(false)
  const byId = useMemo(
    () => new Map((people ?? []).map((person) => [person.id, person])),
    [people]
  )
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds])

  const toggle = (id: string, selected: boolean) =>
    onChange(
      selected
        ? [...selectedIds, id]
        : selectedIds.filter((value) => value !== id)
    )

  return (
    <div className="flex flex-col gap-2">
      {selectedIds.length === 0 ? (
        <p
          className={cn(
            "rounded-xl border border-dashed border-brand-outline px-4 py-3 text-center text-xs text-muted-foreground",
            invalid && "border-destructive/50"
          )}
        >
          {emptyHint}
        </p>
      ) : (
        <ul className="flex flex-col overflow-hidden rounded-xl border border-brand-outline">
          {selectedIds.map((id) => {
            const person = byId.get(id)
            return (
              <li
                key={id}
                className="flex items-center gap-3 border-b border-brand-outline px-3 py-2 last:border-b-0"
              >
                {person ? (
                  <>
                    <UserAvatar person={person} size="sm" />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-primary">
                      {fullName(person)}
                      {person.id === currentUserId && (
                        <span className="font-normal text-muted-foreground">
                          {" "}
                          (You)
                        </span>
                      )}
                    </span>
                    {person.role && (
                      <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
                        {ROLE_LABELS[person.role]}
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <Skeleton className="size-6 rounded-full" />
                    <Skeleton className="h-4 flex-1" />
                  </>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="shrink-0 text-muted-foreground"
                  aria-label={`Remove ${person ? fullName(person) : "person"}`}
                  disabled={disabled}
                  onClick={() => toggle(id, false)}
                >
                  <Icon icon="mingcute:close-line" />
                </Button>
              </li>
            )
          })}
        </ul>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              className="self-start"
              disabled={disabled}
            />
          }
        >
          <Icon icon="mingcute:user-add-2-line" />
          {addLabel}
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-[min(24rem,calc(100vw-2rem))] gap-2"
        >
          <PeoplePicker
            people={people}
            isLoading={isLoading}
            isError={isError}
            selectedIds={selectedSet}
            onToggle={toggle}
            currentUserId={currentUserId}
            emptyText={pickerEmptyText}
            disabled={disabled}
            className="h-72"
          />
          <Button
            type="button"
            className="self-end"
            onClick={() => setOpen(false)}
          >
            Done
          </Button>
        </PopoverContent>
      </Popover>
    </div>
  )
}
