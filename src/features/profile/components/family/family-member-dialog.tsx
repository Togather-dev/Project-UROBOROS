import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { FormDialog } from "@/features/profile/components/form-dialog"
import {
  useAddChild,
  useAddParent,
  useUpdateChild,
  useUpdateParent,
} from "@/features/profile/hooks/use-family"
import {
  addGuardianSchema,
  childFormSchema,
  type FamilyMemberInput,
} from "@/features/profile/schemas/profile.schema"
import { getErrorMessage } from "@/lib/errors"

export type MemberDialogState =
  | { kind: "guardian" | "child"; member?: undefined }
  | {
      kind: "guardian" | "child"
      member: {
        id: string
        firstName: string | null
        lastName: string | null
        mobileNumber?: string | null
      }
    }

interface FamilyMemberDialogProps {
  /** `null` when closed. */
  state: MemberDialogState | null
  onClose: () => void
}

/** Add or edit a guardian (name + mobile) or a child (name). */
export function FamilyMemberDialog({
  state,
  onClose,
}: FamilyMemberDialogProps) {
  // Keeps showing the last member while the dialog animates closed.
  const [shown, setShown] = useState(state)
  if (state && state !== shown) setShown(state)

  // Keyed so each opening starts from its own values.
  return (
    <MemberForm
      key={shown ? `${shown.kind}-${shown.member?.id ?? "new"}` : "none"}
      state={shown}
      open={state !== null}
      onClose={onClose}
    />
  )
}

function MemberForm({
  state,
  open,
  onClose,
}: FamilyMemberDialogProps & { open: boolean }) {
  const isGuardian = state?.kind === "guardian"
  const editing = state?.member
  const noun = isGuardian ? "Guardian" : "Child"

  const addParent = useAddParent()
  const updateParent = useUpdateParent()
  const addChild = useAddChild()
  const updateChild = useUpdateChild()
  const mutation = isGuardian
    ? editing
      ? updateParent
      : addParent
    : editing
      ? updateChild
      : addChild
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<FamilyMemberInput>({
    resolver: zodResolver(isGuardian ? addGuardianSchema : childFormSchema),
    defaultValues: {
      firstName: editing?.firstName ?? "",
      lastName: editing?.lastName ?? "",
      mobileNumber: editing?.mobileNumber ?? "",
    },
  })

  const onSubmit = (values: FamilyMemberInput) => {
    setServerError(null)
    const names = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
    }
    const options = {
      onSuccess: onClose,
      onError: (error: unknown) => setServerError(getErrorMessage(error)),
    }

    if (isGuardian) {
      const input = { ...names, mobileNumber: values.mobileNumber }
      if (editing) updateParent.mutate({ id: editing.id, ...input }, options)
      else addParent.mutate(input, options)
    } else if (editing) {
      updateChild.mutate({ id: editing.id, ...names }, options)
    } else {
      addChild.mutate(names, options)
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
      title={editing ? `Edit ${noun}` : `Add ${noun}`}
      description={
        isGuardian
          ? "A parent or guardian without their own account. To add someone who has one, invite them instead."
          : "Children can then be registered for events."
      }
      onSubmit={form.handleSubmit(onSubmit)}
      submitLabel={editing ? "Save" : `Add ${noun}`}
      isPending={mutation.isPending}
      error={serverError}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Controller
          name="firstName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="member-first-name">First name</FieldLabel>
              <Input
                {...field}
                id="member-first-name"
                autoComplete="off"
                aria-invalid={fieldState.invalid}
                disabled={mutation.isPending}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="lastName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="member-last-name">Last name</FieldLabel>
              <Input
                {...field}
                id="member-last-name"
                autoComplete="off"
                aria-invalid={fieldState.invalid}
                disabled={mutation.isPending}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </div>
      {isGuardian && (
        <Controller
          name="mobileNumber"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="member-mobile">Mobile number</FieldLabel>
              <Input
                {...field}
                id="member-mobile"
                type="tel"
                inputMode="tel"
                placeholder="07123 456789"
                aria-invalid={fieldState.invalid}
                disabled={mutation.isPending}
              />
              <FieldDescription>A UK mobile number.</FieldDescription>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      )}
    </FormDialog>
  )
}
