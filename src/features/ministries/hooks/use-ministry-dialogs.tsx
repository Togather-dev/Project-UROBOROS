import { useState } from "react"

import { DeleteMinistryDialog } from "@/features/ministries/components/delete-ministry-dialog"
import { GroupFormDialog } from "@/features/ministries/components/group-form-dialog"
import { MinistryFormDialog } from "@/features/ministries/components/ministry-form-dialog"
import type { Ministry } from "@/features/ministries/types/ministry.types"

export type MinistryAction = "edit" | "create-group" | "delete"

type OpenDialog = { action: MinistryAction; ministry: Ministry } | null

interface MinistryDialogsOptions {
  onGroupCreated?: (ministryId: string, groupId: string) => void
  onMinistryDeleted?: (ministryId: string) => void
}

/**
 * The dialogs a ministry's settings menu opens in the overview pane (edit,
 * new group, delete). Render `dialogs` once and call
 * `openDialog` from the menu.
 */
export function useMinistryDialogs({
  onGroupCreated,
  onMinistryDeleted,
}: MinistryDialogsOptions = {}) {
  const [dialog, setDialog] = useState<OpenDialog>(null)
  const closeDialog = (open: boolean) => !open && setDialog(null)

  const dialogs = dialog && (
    <>
      <MinistryFormDialog
        open={dialog.action === "edit"}
        onOpenChange={closeDialog}
        ministry={dialog.ministry}
      />
      <GroupFormDialog
        open={dialog.action === "create-group"}
        onOpenChange={closeDialog}
        ministryId={dialog.ministry.id}
        ministryName={dialog.ministry.ministry_name}
        onCreated={(groupId) => onGroupCreated?.(dialog.ministry.id, groupId)}
      />
      <DeleteMinistryDialog
        open={dialog.action === "delete"}
        onOpenChange={closeDialog}
        ministry={dialog.ministry}
        onDeleted={onMinistryDeleted}
      />
    </>
  )

  return {
    openDialog: (action: MinistryAction, ministry: Ministry) =>
      setDialog({ action, ministry }),
    dialogs,
  }
}
