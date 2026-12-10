import { useMemo } from "react"

import { PeoplePickerDialog } from "@/features/ministries/components/people-picker-dialog"
import {
  useAddMinistryCoordinators,
  useCoordinatorCandidates,
} from "@/features/ministries/hooks/use-ministries"

interface AddCoordinatorsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  ministryId: string
  ministryName: string
  /** Current coordinators, left out of the list. */
  coordinatorIds: ReadonlySet<string>
}

/** Picks admins or coordinators to run a ministry ("Create and manage ministries"). */
export function AddCoordinatorsDialog({
  open,
  onOpenChange,
  ministryId,
  ministryName,
  coordinatorIds,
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
