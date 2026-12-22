import { useMemo, type ComponentProps } from "react"

import { PeoplePickerDialog } from "@/features/ministries/components/people-picker-dialog"
import {
  useAddMinistryCoordinators,
  useCoordinatorCandidates,
} from "@/features/ministries/hooks/use-ministries"

const NO_ONE: ReadonlySet<string> = new Set()

interface AddCoordinatorsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  ministryId: string
  ministryName: string
  /** Current coordinators, left out of the list; none by default. */
  coordinatorIds?: ReadonlySet<string>
  finalFocus?: ComponentProps<typeof PeoplePickerDialog>["finalFocus"]
}

/** Picks admins or coordinators to run a ministry ("Create and manage ministries"). */
export function AddCoordinatorsDialog({
  open,
  onOpenChange,
  ministryId,
  ministryName,
  coordinatorIds = NO_ONE,
  finalFocus,
}: AddCoordinatorsDialogProps) {
  const candidates = useCoordinatorCandidates(open)
  const add = useAddMinistryCoordinators()

  const people = useMemo(
    () => candidates.data?.filter((person) => !coordinatorIds.has(person.id)),
    [candidates.data, coordinatorIds]
  )

  return (
    <PeoplePickerDialog
      open={open}
      onOpenChange={onOpenChange}
      finalFocus={finalFocus}
      title="Add coordinators"
      description={`Coordinators run ${ministryName}'s groups, members and permissions. Only admin and coordinator accounts are listed.`}
      people={people}
      isLoading={candidates.isLoading}
      isError={candidates.isError}
      emptyText="Every admin and coordinator already runs this ministry."
      noun="coordinator"
      isPending={add.isPending}
      onConfirm={(coordinatorIds) =>
        add.mutate(
          { ministryId, coordinatorIds },
          { onSuccess: () => onOpenChange(false) }
        )
      }
    />
  )
}
