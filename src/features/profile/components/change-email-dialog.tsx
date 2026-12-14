import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { FormDialog } from "@/features/profile/components/form-dialog"
import { useUpdateEmail } from "@/features/profile/hooks/use-account"
import { changeEmailSchema } from "@/features/profile/schemas/profile.schema"
import { getErrorMessage } from "@/lib/errors"

interface ChangeEmailDialogProps {
  currentEmail: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Sends a confirmation link to the new address, as v2's Change Email sheet. */
export function ChangeEmailDialog({
  currentEmail,
  open,
  onOpenChange,
}: ChangeEmailDialogProps) {
  const updateEmail = useUpdateEmail()
  const [serverError, setServerError] = useState<string | null>(null)
  const form = useForm({
    resolver: zodResolver(changeEmailSchema),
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
      title="Change Email"
      description={`We'll send a link to the new address. Your email stays ${currentEmail} until you open it.`}
      onSubmit={form.handleSubmit(({ email }) => {
        setServerError(null)
        updateEmail.mutate(email, {
          onSuccess: () => close(false),
          onError: (error) => setServerError(getErrorMessage(error)),
        })
      })}
      submitLabel="Send Confirmation"
      isPending={updateEmail.isPending}
      error={serverError}
    >
      <Controller
        name="email"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="new-email">New email</FieldLabel>
            <Input
              {...field}
              id="new-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={fieldState.invalid}
              disabled={updateEmail.isPending}
            />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
    </FormDialog>
  )
}
