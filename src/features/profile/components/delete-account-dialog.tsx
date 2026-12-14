import { useState } from "react"
import { Icon } from "@iconify/react"

import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { FormDialog } from "@/features/profile/components/form-dialog"
import { useDeleteAccount } from "@/features/profile/hooks/use-account"

const CONFIRM_TEXT = "CONFIRM"

interface DeleteAccountDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * v2's Delete Account: typed confirmation, then the `delete-account` edge
 * function. Signing out afterwards takes the user to the landing page.
 */
export function DeleteAccountDialog({
  open,
  onOpenChange,
}: DeleteAccountDialogProps) {
  const deleteAccount = useDeleteAccount()
  const [confirmText, setConfirmText] = useState("")
  const [serverError, setServerError] = useState<string | null>(null)
  const confirmed = confirmText.trim() === CONFIRM_TEXT

  const close = (next: boolean) => {
    onOpenChange(next)
    if (!next) {
      setConfirmText("")
      setServerError(null)
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={close}
      title="Delete Account"
      description="This can't be undone."
      onSubmit={(event) => {
        event.preventDefault()
        if (!confirmed) return
        setServerError(null)
        deleteAccount.mutate(undefined, {
          onError: () =>
            setServerError("Could not delete your account. Please try again."),
        })
      }}
      submitLabel="Delete Account"
      submitIcon={<Icon icon="mingcute:delete-2-line" />}
      isPending={deleteAccount.isPending}
      submitDisabled={!confirmed}
      destructive
      error={serverError}
    >
      <p className="leading-relaxed text-primary">
        Your personal information will be permanently removed. Attendance
        records and certain historical activity records may be retained for
        reporting purposes but will no longer be linked to your account.
      </p>
      <Field>
        <FieldLabel htmlFor="delete-confirm">
          Type {CONFIRM_TEXT} to delete
        </FieldLabel>
        <Input
          id="delete-confirm"
          value={confirmText}
          onChange={(event) => setConfirmText(event.target.value)}
          placeholder={CONFIRM_TEXT}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          disabled={deleteAccount.isPending}
        />
      </Field>
    </FormDialog>
  )
}
