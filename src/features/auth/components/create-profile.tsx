import { useState } from "react"
import { useNavigate } from "react-router-dom"

import { AppDialog } from "@/components/common/AppDialog"
import { PasswordInput } from "@/components/common/PasswordInput"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { useSignUp } from "@/features/auth/hooks/use-signup"
import {
  createProfileSchema,
  type CreateProfileInput,
} from "@/features/auth/schemas/createProfileSchema"
import { savePendingSignup } from "@/features/auth/utils/pending-signup"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

export default function CreateProfile() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [hasConsent, setHasConsent] = useState(false)
  const { mutate: signUp, isPending: isSigningUp } = useSignUp()

  const form = useForm<CreateProfileInput>({
    resolver: zodResolver(createProfileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      mobileNumber: "",
      email: "",
      password: "",
      confirmPassword: "",
      consent: false,
    },
    mode: "onSubmit",
  })

  const onSubmit = (data: CreateProfileInput) => {
    signUp(data, {
      onSuccess: () => {
        savePendingSignup({
          email: data.email.trim().toLowerCase(),
          sentAt: Date.now(),
        })
        toast.add({
          title: "Check your email",
          description: "Enter the verification code we sent you.",
          type: "success",
        })
        form.reset()
        setHasConsent(false)
        setOpen(false)
        navigate("/verify-email")
      },
    })
  }

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen)

    if (!nextOpen && !isSigningUp) {
      form.reset()
      setHasConsent(false)
    }
  }

  return (
    <AppDialog
      title="Create New Profile"
      description="Create a new profile to join the platform."
      open={open}
      onOpenChange={handleOpenChange}
      showHeaderCloseButton={false}
      trigger={
        <Button variant="secondary" className="bg-white/50">
          Create Profile
        </Button>
      }
      submitButtonText={isSigningUp ? "Registering..." : "Register"}
      submitButtonForm="create-profile-form"
      submitButtonDisabled={!hasConsent || isSigningUp}
      size="lg"
    >
      <form id="create-profile-form" onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="firstName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="create-profile-first-name">
                    First Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id="create-profile-first-name"
                    aria-invalid={fieldState.invalid}
                    placeholder="John"
                    autoComplete="given-name"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="lastName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="create-profile-last-name">
                    Last Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id="create-profile-last-name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Doe"
                    autoComplete="family-name"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
          <Controller
            name="mobileNumber"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="create-profile-mobile-number">
                  Contact Tel No.
                </FieldLabel>
                <Input
                  {...field}
                  id="create-profile-mobile-number"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  aria-invalid={fieldState.invalid}
                  placeholder="+447123456789"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="create-profile-email">Email</FieldLabel>
                <Input
                  {...field}
                  id="create-profile-email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={fieldState.invalid}
                  placeholder="e.g. john@email.com"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="create-profile-password">
                    Password
                  </FieldLabel>
                  <PasswordInput
                    {...field}
                    id="create-profile-password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter Password"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="confirmPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="create-profile-confirm-password">
                    Confirm Password
                  </FieldLabel>
                  <PasswordInput
                    {...field}
                    id="create-profile-confirm-password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Confirm Password"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <Controller
            name="consent"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                <Checkbox
                  id="create-profile-consent"
                  name={field.name}
                  inputRef={field.ref}
                  checked={hasConsent}
                  onBlur={field.onBlur}
                  onCheckedChange={(checked) => {
                    setHasConsent(checked)
                    field.onChange(checked)
                  }}
                  aria-invalid={fieldState.invalid}
                />
                <FieldContent>
                  <FieldLabel
                    htmlFor="create-profile-consent"
                    className="cursor-pointer items-start text-sm leading-relaxed font-normal text-primary/80"
                  >
                    I confirm that St Laurence&apos;s Parish may store the
                    personal information provided here and may use this data to
                    contact me (including by email) about Parish support, news,
                    and activities. This data may be shared with Parish staff
                    and volunteers administering the Parish database, and with
                    volunteers who organise support or activities in which I
                    expressed an interest. I understand that I can withdraw this
                    consent at any time by contacting the Parish Office.
                  </FieldLabel>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </FieldContent>
              </Field>
            )}
          />
          {form.formState.errors.root && (
            <FieldError errors={[form.formState.errors.root]} />
          )}
        </FieldGroup>
      </form>
    </AppDialog>
  )
}
