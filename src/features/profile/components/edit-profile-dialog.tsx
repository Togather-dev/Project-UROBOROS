import { useEffect, useRef, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Icon } from "@iconify/react"
import { Controller, useForm } from "react-hook-form"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { ImagePreview } from "@/components/common/ImagePreview"
import { UserAvatar } from "@/components/common/UserAvatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { useDiscardGuard } from "@/features/ministries/hooks/use-discard-guard"
import { ChangeEmailDialog } from "@/features/profile/components/change-email-dialog"
import { useUpdateCurrentUser } from "@/features/profile/hooks/use-profile"
import {
  profileFormSchema,
  type ProfileFormValues,
} from "@/features/profile/schemas/profile.schema"
import {
  PROFILE_PICTURE_TYPES,
  profilePictureError,
  toSquareJpeg,
} from "@/features/profile/utils/resize-image"
import { getErrorMessage } from "@/lib/errors"
import type { Profile } from "@/types/user.types"

const FORM_ID = "edit-profile-form"

interface EditProfileDialogProps {
  profile: Profile
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Profile picture, name, email and mobile number, as v2's Edit User Account. */
export function EditProfileDialog({
  profile,
  open,
  onOpenChange,
}: EditProfileDialogProps) {
  const guard = useDiscardGuard(onOpenChange)

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={guard.onOpenChange}
        disablePointerDismissal
      >
        <DialogContent className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 p-0 text-primary sm:max-w-lg">
          <DialogHeader className="gap-0.5 border-b px-6 py-5">
            <DialogTitle className="text-xl font-bold text-primary">
              Edit Profile
            </DialogTitle>
            <DialogDescription className="flex items-center gap-1">
              <Icon icon="mingcute:earth-2-line" className="size-4" />
              Your name and picture can be seen by other members.
            </DialogDescription>
          </DialogHeader>
          {open && (
            <EditProfileForm
              profile={profile}
              onDone={guard.close}
              onDirtyChange={guard.setDirty}
            />
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDialog {...guard.confirmProps} />
    </>
  )
}

function EditProfileForm({
  profile,
  onDone,
  onDirtyChange,
}: {
  profile: Profile
  onDone: () => void
  onDirtyChange: (dirty: boolean) => void
}) {
  const { user } = useAuth()
  const update = useUpdateCurrentUser()
  const fileInput = useRef<HTMLInputElement>(null)
  const [picture, setPicture] = useState<Blob | null>(null)
  const [removePicture, setRemovePicture] = useState(false)
  const [pictureError, setPictureError] = useState<string | null>(null)
  const [preparing, setPreparing] = useState(false)
  const [emailOpen, setEmailOpen] = useState(false)

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      firstName: profile.first_name ?? "",
      lastName: profile.last_name ?? "",
      mobileNumber: profile.mobile_number ?? "",
    },
  })

  const { isDirty } = form.formState
  const pictureChanged = Boolean(picture) || removePicture
  useEffect(() => {
    onDirtyChange(isDirty || pictureChanged)
  }, [isDirty, pictureChanged, onDirtyChange])

  const hasSavedPicture = Boolean(profile.profile_picture_url)
  const showsPicture = Boolean(picture) || (hasSavedPicture && !removePicture)
  const isPending = update.isPending || preparing

  const pick = async (file: File | undefined) => {
    if (!file) return
    const problem = profilePictureError(file)
    setPictureError(problem)
    if (problem) return

    setPreparing(true)
    try {
      setPicture(await toSquareJpeg(file))
      setRemovePicture(false)
    } catch (error) {
      setPictureError(getErrorMessage(error))
    } finally {
      setPreparing(false)
    }
  }

  const remove = () => {
    setPicture(null)
    setPictureError(null)
    setRemovePicture(hasSavedPicture)
  }

  const onSubmit = (values: ProfileFormValues) =>
    update.mutate(
      {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        mobileNumber: values.mobileNumber.replace(/\s+/g, ""),
        currentPicture: profile.profile_picture_url,
        picture,
        removePicture,
      },
      { onSuccess: onDone }
    )

  return (
    <>
      <form
        id={FORM_ID}
        className="flex min-h-0 flex-col gap-5 overflow-y-auto px-6 py-5"
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        <Field>
          <FieldLabel>Profile picture</FieldLabel>
          <div className="flex items-center gap-4 rounded-2xl border border-brand-outline bg-brand-surface p-4">
            {picture ? (
              <ImagePreview
                file={picture}
                alt="New profile picture"
                className="size-20 shrink-0 rounded-full object-cover ring-4 ring-white"
              />
            ) : (
              <UserAvatar
                person={
                  removePicture
                    ? { ...profile, profile_picture_url: null }
                    : profile
                }
                className="size-20 ring-4 ring-white"
                fallbackClassName="text-xl"
              />
            )}
            <div className="flex flex-col items-start gap-2">
              <input
                ref={fileInput}
                type="file"
                accept={PROFILE_PICTURE_TYPES.join(",")}
                className="sr-only"
                tabIndex={-1}
                onChange={(event) => {
                  pick(event.target.files?.[0])
                  event.target.value = ""
                }}
              />
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => fileInput.current?.click()}
              >
                {preparing ? (
                  <Spinner />
                ) : (
                  <Icon icon="mingcute:upload-2-line" />
                )}
                Upload New Image
              </Button>
              {showsPicture && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={isPending}
                  onClick={remove}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  Remove
                </Button>
              )}
            </div>
          </div>
          {pictureError && (
            <p role="alert" className="text-sm text-destructive">
              {pictureError}
            </p>
          )}
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Controller
            name="firstName"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="profile-first-name">First name</FieldLabel>
                <Input
                  {...field}
                  id="profile-first-name"
                  autoComplete="given-name"
                  aria-invalid={fieldState.invalid}
                  disabled={isPending}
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
                <FieldLabel htmlFor="profile-last-name">Last name</FieldLabel>
                <Input
                  {...field}
                  id="profile-last-name"
                  autoComplete="family-name"
                  aria-invalid={fieldState.invalid}
                  disabled={isPending}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </div>

        <Field>
          <FieldLabel htmlFor="profile-email">Email</FieldLabel>
          <div className="flex items-center gap-2">
            <Input
              id="profile-email"
              value={user?.email ?? ""}
              readOnly
              className="bg-brand-surface"
            />
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setEmailOpen(true)}
            >
              Change
            </Button>
          </div>
        </Field>

        <Controller
          name="mobileNumber"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="profile-mobile">Mobile number</FieldLabel>
              <Input
                {...field}
                id="profile-mobile"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="07123 456789"
                aria-invalid={fieldState.invalid}
                disabled={isPending}
              />
              <FieldDescription>A UK mobile number.</FieldDescription>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </form>

      <DialogFooter className="m-0 flex-row gap-3 rounded-none border-t bg-transparent px-6 py-4">
        <DialogClose
          render={
            <Button variant="outline" disabled={isPending}>
              Cancel
            </Button>
          }
        />
        <Button type="submit" form={FORM_ID} disabled={isPending}>
          {update.isPending && <Spinner />}
          Save Changes
        </Button>
      </DialogFooter>

      <ChangeEmailDialog
        currentEmail={user?.email ?? ""}
        open={emailOpen}
        onOpenChange={setEmailOpen}
      />
    </>
  )
}
