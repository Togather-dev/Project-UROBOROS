import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { useDeleteMinistry } from "@/features/ministries/hooks/use-ministries"

interface DeleteMinistryDialogProps {
  ministry: { id: string; ministry_name: string }
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted?: (ministryId: string) => void
}

/** Confirms deleting a ministry, which takes its groups and posts with it. */
export function DeleteMinistryDialog({
  ministry,
  open,
  onOpenChange,
  onDeleted,
}: DeleteMinistryDialogProps) {
  const deleteMutation = useDeleteMinistry()

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Delete ${ministry.ministry_name}?`}
      description="Its groups, memberships, group announcements and forms will be permanently removed. This can't be undone."
      confirmText="Delete ministry"
      destructive
      isPending={deleteMutation.isPending}
      onConfirm={() =>
        deleteMutation.mutate(ministry.id, {
          onSuccess: () => {
            onOpenChange(false)
            onDeleted?.(ministry.id)
          },
        })
      }
    />
  )
}
