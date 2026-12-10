import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { useDeleteGroup } from "@/features/ministries/hooks/use-groups"

interface DeleteGroupDialogProps {
  group: { id: string; name: string }
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted?: (groupId: string) => void
}

/** Confirms deleting a group along with its announcements and memberships. */
export function DeleteGroupDialog({
  group,
  open,
  onOpenChange,
  onDeleted,
}: DeleteGroupDialogProps) {
  const deleteMutation = useDeleteGroup()

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Delete ${group.name}?`}
      description="The group's announcements will be deleted, everyone will be removed from it, and their group permissions lost. This can't be undone."
      confirmText="Delete group"
      destructive
      isPending={deleteMutation.isPending}
      onConfirm={() =>
        deleteMutation.mutate(group.id, {
          onSuccess: () => {
            onOpenChange(false)
            onDeleted?.(group.id)
          },
        })
      }
    />
  )
}
