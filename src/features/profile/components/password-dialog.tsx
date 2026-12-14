import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Icon } from "@iconify/react"
import {
  Controller,
  useForm,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form"

import { PasswordInput } from "@/components/common/PasswordInput"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { FormDialog } from "@/features/profile/components/form-dialog"
import {
  useSetPassword,
  useUpdatePassword,
} from "@/features/profile/hooks/use-account"
import {
  changePasswordSchema,
  setPasswordSchema,
  type ChangePasswordInput,
  type SetPasswordInput,
} from "@/features/profile/schemas/profile.schema"
import { getErrorMessage } from "@/lib/errors"

interface PasswordDialogProps {
  /** `set` for an account that signed in with Google or Microsoft only. */
  mode: "change" | "set"
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PasswordDialog({
  mode,
  open,
  onOpenChange,
}: PasswordDialogProps) {
  return mode === "change" ? (
    <ChangePasswordDialog open={open} onOpenChange={onOpenChange} />
  ) : (
    <SetPasswordDialog open={open} onOpenChange={onOpenChange} />
  )
}

type DialogProps = Omit<PasswordDialogProps, "mode">

function ChangePasswordDialog({ open, onOpenChange }: DialogProps) {
  const { user } = useAuth()
  const update = useUpdatePassword()
  const [serverError, setServerError] = useState<string | null>(null)
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", password: "", confirmPassword: "" },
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
      title="Change Password"
      description="Use a strong password you haven't used before."
      onSubmit={form.handleSubmit((values) => {
        setServerError(null)
        update.mutate(
          {
            email: user?.email ?? "",
            currentPassword: values.currentPassword,
            newPassword: values.password,
          },
          {
            onSuccess: () => close(false),
            onError: (error) => setServerError(getErrorMessage(error)),
          }
        )
      })}
      submitLabel="Change Password"
      submitIcon={<Icon icon="mingcute:lock-line" />}
      isPending={update.isPending}
      error={serverError}
    >
      <PasswordField
        control={form.control}
        name="currentPassword"
        label="Current password"
        autoComplete="current-password"
        disabled={update.isPending}
      />
      <PasswordField
        control={form.control}
        name="password"
        label="New password"
        hint="At least 6 characters."
        autoComplete="new-password"
        disabled={update.isPending}
      />
      <PasswordField
        control={form.control}
        name="confirmPassword"
        label="Confirm new password"
        autoComplete="new-password"
        disabled={update.isPending}
      />
    </FormDialog>
  )
}

function SetPasswordDialog({ open, onOpenChange }: DialogProps) {
  const set = useSetPassword()
  const [serverError, setServerError] = useState<string | null>(null)
  const form = useForm<SetPasswordInput>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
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
      title="Set Password"
      description="You signed in with a connected account, so you don't have a password yet. Set one to also sign in with your email."
      onSubmit={form.handleSubmit((values) => {
        setServerError(null)
        set.mutate(values.password, {
          onSuccess: () => close(false),
          onError: (error) => setServerError(getErrorMessage(error)),
        })
      })}
      submitLabel="Set Password"
      submitIcon={<Icon icon="mingcute:lock-line" />}
      isPending={set.isPending}
      error={serverError}
    >
      <PasswordField
        control={form.control}
        name="password"
        label="New password"
        hint="At least 6 characters."
        autoComplete="new-password"
        disabled={set.isPending}
      />
      <PasswordField
        control={form.control}
        name="confirmPassword"
        label="Confirm password"
        autoComplete="new-password"
        disabled={set.isPending}
      />
    </FormDialog>
  )
}

function PasswordField<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  autoComplete,
  disabled,
}: {
  control: Control<T>
  name: Path<T>
  label: string
  hint?: string
  autoComplete: string
  disabled: boolean
}) {
  const id = `password-${name}`

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <PasswordInput
            {...field}
            id={id}
            autoComplete={autoComplete}
            aria-invalid={fieldState.invalid}
            disabled={disabled}
          />
          {hint && <FieldDescription>{hint}</FieldDescription>}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}
