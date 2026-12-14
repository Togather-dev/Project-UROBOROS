import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Icon } from "@iconify/react"
import { Controller, useForm } from "react-hook-form"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { FormDialog } from "@/features/profile/components/form-dialog"
import { useInviteFamilyMember } from "@/features/profile/hooks/use-family"
import { inviteFamilySchema } from "@/features/profile/schemas/profile.schema"
import { getErrorMessage } from "@/lib/errors"

interface InviteFamilyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Asks an existing account, by email, to combine families with yours. */
export function InviteFamilyDialog({
  open,
  onOpenChange,
}: InviteFamilyDialogProps) {
  const invite = useInviteFamilyMember()
  const [serverError, setServerError] = useState<string | null>(null)
  const form = useForm({
    resolver: zodResolver(inviteFamilySchema),
    defaultValues: { email: "" },
  })

  const close = (next: boolean) => {
    onOpenChange(next)
    if (!next) {
      form.reset()
      setServerError(null)
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={close}
      title="Invite Family Member"
      description="Combine households with a spouse or partner who already has an account."
      onSubmit={form.handleSubmit(({ email }) => {
        setServerError(null)
        invite.mutate(email, {
          onSuccess: () => close(false),
          // The server's own message says why (unknown email, already linked…).
          onError: (error) => setServerError(getErrorMessage(error)),
        })
      })}
      submitLabel="Send Invitation"
      submitIcon={<Icon icon="mingcute:send-plane-line" />}
      isPending={invite.isPending}
      error={serverError}
    >
      <Controller
        name="email"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="invite-email">Their account email</FieldLabel>
            <Input
              {...field}
              id="invite-email"
              type="email"
              inputMode="email"
              autoComplete="off"
              placeholder="name@example.com"
              aria-invalid={fieldState.invalid}
              disabled={invite.isPending}
            />
            <FieldDescription>
              They'll get an invitation to accept. Once they do, you'll both
              manage one household.
            </FieldDescription>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
    </FormDialog>
  )
}
