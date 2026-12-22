import { useMemo, useState, type ComponentProps, type ReactNode } from "react"

import { UserAvatar } from "@/components/common/UserAvatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { PeoplePicker } from "@/features/ministries/components/people-picker"
import type { PersonOption } from "@/features/ministries/types/ministry.types"
import { plural } from "@/features/ministries/utils/ministry.utils"

interface PeoplePickerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: ReactNode
  /** Everyone who can be picked (already excluding current ones). */
  people: PersonOption[] | undefined
  isLoading?: boolean
  isError?: boolean
  /** Shown when nobody is left to pick. */
  emptyText: string
  /** Singular noun for the button, e.g. "member" → "Add 3 members". */
  noun: string
  isPending: boolean
  /** Save the picks; close the dialog from the mutation's success. */
  onConfirm: (ids: string[]) => void
  /** Where focus goes on close, when the opener may be gone by then. */
  finalFocus?: ComponentProps<typeof DialogContent>["finalFocus"]
}

/**
 * Picks several people at once: search, a full-height checklist, and a
 * footer that shows who's picked. Shared by Add members and Add coordinators.
 */
export function PeoplePickerDialog({
  open,
  onOpenChange,
  title,
  description,
  finalFocus,
  ...pickerProps
}: PeoplePickerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        finalFocus={finalFocus}
        className="h-[min(38rem,90dvh)] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 p-0 text-primary sm:max-w-lg"
      >
        <DialogHeader className="gap-0.5 border-b px-4 py-5 sm:px-6">
          <DialogTitle className="text-xl font-bold text-primary">
            {title}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {description}
          </DialogDescription>
        </DialogHeader>
        {open && <PickerBody {...pickerProps} />}
      </DialogContent>
    </Dialog>
  )
}

function PickerBody({
  people,
  isLoading,
  isError,
  emptyText,
  noun,
  isPending,
  onConfirm,
}: Omit<
  PeoplePickerDialogProps,
  "open" | "onOpenChange" | "title" | "description" | "finalFocus"
>) {
  const { user } = useAuth()
  const [selected, setSelected] = useState<string[]>([])
  const selectedSet = useMemo(() => new Set(selected), [selected])

  const byId = useMemo(
    () => new Map((people ?? []).map((person) => [person.id, person])),
    [people]
  )
  const preview = selected.slice(0, 3).flatMap((id) => byId.get(id) ?? [])

  const count = selected.length

  return (
    <>
      <PeoplePicker
        layout="flush"
        people={people}
        isLoading={isLoading}
        isError={isError}
        selectedIds={selectedSet}
        onToggle={(id, checked) =>
          setSelected((previous) =>
            checked
              ? [...previous, id]
              : previous.filter((value) => value !== id)
          )
        }
        currentUserId={user?.id}
        emptyText={emptyText}
        disabled={isPending}
      />

      <DialogFooter className="m-0 flex-row flex-wrap items-center gap-3 rounded-none border-t bg-transparent px-4 py-4 sm:px-6">
        <div
          className="flex min-h-10 w-full items-center gap-2 sm:mr-auto sm:w-auto"
          aria-live="polite"
        >
          {count === 0 ? (
            <span className="text-sm text-muted-foreground">
              No one selected yet
            </span>
          ) : (
            <>
              <span className="flex -space-x-2">
                {preview.map((person) => (
                  <UserAvatar
                    key={person.id}
                    person={person}
                    size="sm"
                    className="ring-2 ring-white"
                  />
                ))}
              </span>
              <span className="text-sm font-medium text-primary">
                {count} selected
              </span>
              <Button
                variant="link"
                className="h-auto px-1 text-xs text-muted-foreground"
                disabled={isPending}
                onClick={() => setSelected([])}
              >
                Clear
              </Button>
            </>
          )}
        </div>
        <div className="ml-auto flex gap-3">
          <DialogClose
            render={
              <Button variant="outline" disabled={isPending}>
                Cancel
              </Button>
            }
          />
          <Button
            disabled={count === 0 || isPending}
            onClick={() => onConfirm(selected)}
          >
            {isPending && <Spinner />}
            {count === 0 ? `Add ${noun}s` : `Add ${plural(count, noun)}`}
          </Button>
        </div>
      </DialogFooter>
    </>
  )
}
