import { useMemo } from "react"

import { PeoplePickerDialog } from "@/features/ministries/components/people-picker-dialog"
import {
  useAddGroupMembers,
  useGroupMemberCandidates,
} from "@/features/ministries/hooks/use-groups"

interface AddMembersDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  groupId: string
  groupName: string
  ministryId: string
  /** Current members, left out of the list. */
  memberUserIds: ReadonlySet<string>
}

/** Picks people to add to a group ("Add or remove members"). */
export function AddMembersDialog({
  open,
  onOpenChange,
  groupId,
  groupName,
  ministryId,
  memberUserIds,
}: AddMembersDialogProps) {
  const candidates = useGroupMemberCandidates(ministryId, open)
  const add = useAddGroupMembers()

  const people = useMemo(
    () => candidates.data?.filter((person) => !memberUserIds.has(person.id)),
    [candidates.data, memberUserIds]
  )

  return (
    <PeoplePickerDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add members"
      description={`Add people to ${groupName}. New members start with no permissions.`}
      people={people}
      isLoading={candidates.isLoading}
      isError={candidates.isError}
      emptyText="Everyone is already in this group."
      noun="member"
      isPending={add.isPending}
      onConfirm={(userIds) =>
        add.mutate(
          { groupId, userIds },
          { onSuccess: () => onOpenChange(false) }
        )
      }
    />
  )
}
