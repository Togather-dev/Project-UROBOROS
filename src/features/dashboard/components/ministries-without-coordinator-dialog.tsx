import { useState, type ComponentProps } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { useReturnFocus } from "@/features/dashboard/hooks/use-return-focus"
import type { DashboardMinistry } from "@/features/dashboard/types/dashboard.types"
import { plural } from "@/features/dashboard/utils/dashboard.utils"
import { AddCoordinatorsDialog } from "@/features/ministries/components/add-coordinators-dialog"

/** Search appears once the list is longer than this. */
const SEARCH_THRESHOLD = 6

interface MinistriesWithoutCoordinatorDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  ministries: DashboardMinistry[]
  finalFocus?: ComponentProps<typeof DialogContent>["finalFocus"]
}

/**
 * Every ministry nobody coordinates, to work through without leaving the
 * dashboard: each one leaves the list once it has a coordinator.
 */
export function MinistriesWithoutCoordinatorDialog({
  open,
  onOpenChange,
  ministries,
  finalFocus,
}: MinistriesWithoutCoordinatorDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* The people picker's size, so opening it over this reads as a step. */}
      <DialogContent
        finalFocus={finalFocus}
        className="h-[min(38rem,90dvh)] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 p-0 text-primary sm:max-w-lg"
      >
        <DialogHeader className="gap-1 border-b px-4 py-5 pr-12 sm:px-6 sm:pr-12">
          <DialogTitle className="text-xl leading-tight font-bold text-primary">
            Ministries without a coordinator
          </DialogTitle>
          <DialogDescription>
            {ministries.length === 0
              ? "Nothing left to assign."
              : `${plural(ministries.length, "ministry", "ministries")} left to assign.`}
          </DialogDescription>
        </DialogHeader>
        <MinistryList ministries={ministries} />
        <DialogFooter
          showCloseButton
          className="m-0 flex-row justify-end rounded-none border-t bg-transparent px-4 py-4 sm:px-6"
        />
      </DialogContent>
    </Dialog>
  )
}

function MinistryList({ ministries }: { ministries: DashboardMinistry[] }) {
  // Decided on opening, so the box doesn't vanish while the list is worked
  // through.
  const [searchable] = useState(ministries.length > SEARCH_THRESHOLD)
  const [search, setSearch] = useState("")

  // A ministry found by searching leaves the list once assigned: show the rest
  // then, not "no matches".
  const [listed, setListed] = useState(ministries.length)
  if (ministries.length !== listed) {
    setListed(ministries.length)
    setSearch("")
  }

  // Kept while the picker closes, when the ministry has already left the list.
  const [assigning, setAssigning] = useState<DashboardMinistry | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const { remember, finalFocus } = useReturnFocus()

  const query = search.trim().toLowerCase()
  const shown = ministries.filter((ministry) =>
    ministry.name.toLowerCase().includes(query)
  )

  return (
    <div className="flex min-h-0 flex-col">
      {searchable && ministries.length > 0 && (
        <div className="shrink-0 border-b border-brand-outline px-4 py-3 sm:px-6">
          <InputGroup className="h-10 rounded-full bg-white">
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
        </div>
      )}

      {ministries.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <Icon
            icon="mingcute:check-circle-line"
            className="size-10 text-primary"
            aria-hidden
          />
          <p className="text-lg font-bold text-primary">
            Every ministry has a coordinator
          </p>
        </div>
      ) : shown.length === 0 ? (
        <p className="p-8 text-center text-base text-foreground">
          No ministries match “{search.trim()}”.
        </p>
      ) : (
        <ul className="min-h-0 flex-1 divide-y divide-brand-outline overflow-y-auto px-4 sm:px-6">
          {shown.map((ministry) => (
            // The button goes under a name whose longest word leaves no room.
            <li
              key={ministry.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3"
            >
              <span className="max-w-full min-w-min flex-1 basis-0 text-base leading-snug font-medium break-words">
                {ministry.name}
              </span>
              <Button
                variant="outline"
                className="ml-auto"
                aria-label={`Add coordinator to ${ministry.name}`}
                onClick={(event) => {
                  remember(event.currentTarget)
                  setAssigning(ministry)
                  setPickerOpen(true)
                }}
              >
                Add coordinator
              </Button>
            </li>
          ))}
        </ul>
      )}

      {assigning && (
        <AddCoordinatorsDialog
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          ministryId={assigning.id}
          ministryName={assigning.name}
          finalFocus={finalFocus}
        />
      )}
    </div>
  )
}
