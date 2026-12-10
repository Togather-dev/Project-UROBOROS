import { useEffect, useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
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
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { ImagePickerField } from "@/features/ministries/components/image-picker-field"
import { SelectedPeople } from "@/features/ministries/components/selected-people"
import { useDiscardGuard } from "@/features/ministries/hooks/use-discard-guard"
import {
  useCoordinatorCandidates,
  useCreateMinistry,
  useMinistryCoordinators,
  useUpdateMinistry,
} from "@/features/ministries/hooks/use-ministries"
import {
  ministrySchema,
  type MinistryInput,
} from "@/features/ministries/schemas/ministry.schema"
import type {
  ImageSelection,
  Ministry,
  PersonOption,
} from "@/features/ministries/types/ministry.types"
import { DEFAULT_MINISTRY_IMAGES } from "@/features/ministries/utils/ministry.utils"

const FORM_ID = "ministry-form"

interface MinistryFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Present when editing. */
  ministry?: Ministry
}

/**
 * Create or edit a ministry (holders of "Create and manage ministries").
 * Deleting lives in the ministry's ⋯ menu, away from Save.
 */
export function MinistryFormDialog({
  open,
  onOpenChange,
  ministry,
}: MinistryFormDialogProps) {
  const guard = useDiscardGuard(onOpenChange)

  return (
    <>
      {/* No dismissal on outside click, so a stray click can't discard edits. */}
      <Dialog
        open={open}
        onOpenChange={guard.onOpenChange}
        disablePointerDismissal
      >
        <DialogContent className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 p-0 text-primary sm:max-w-xl">
          <DialogHeader className="gap-0.5 border-b px-6 py-5">
            <DialogTitle className="text-xl font-bold text-primary">
              {ministry ? "Edit Ministry" : "Create Ministry"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {ministry
                ? "Update the ministry's details and coordinators."
                : "Coordinators run the ministry's groups and members."}
            </DialogDescription>
          </DialogHeader>
          {open &&
            (ministry ? (
              <EditMinistryLoader
                ministry={ministry}
                onDone={guard.close}
                onDirtyChange={guard.setDirty}
              />
            ) : (
              <MinistryForm
                onDone={guard.close}
                onDirtyChange={guard.setDirty}
              />
            ))}
        </DialogContent>
      </Dialog>
      <ConfirmDialog {...guard.confirmProps} />
    </>
  )
}

type FormCallbacks = {
  onDone: () => void
  onDirtyChange: (dirty: boolean) => void
}

/** Waits for the current coordinators so the form starts from them. */
function EditMinistryLoader({
  ministry,
  ...callbacks
}: FormCallbacks & { ministry: Ministry }) {
  const { data: coordinators, isError } = useMinistryCoordinators(ministry.id)

  if (isError) {
    return (
      <p className="px-6 py-10 text-center text-sm text-destructive">
        Unable to load this ministry's coordinators.
      </p>
    )
  }
  if (!coordinators) {
    return (
      <div className="flex flex-col gap-3 px-6 py-5" aria-busy="true">
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    )
  }

  return (
    <MinistryForm
      ministry={ministry}
      currentCoordinators={coordinators}
      {...callbacks}
    />
  )
}

function MinistryForm({
  ministry,
  currentCoordinators = [],
  onDone,
  onDirtyChange,
}: FormCallbacks & {
  ministry?: Ministry
  currentCoordinators?: PersonOption[]
}) {
  const { user } = useAuth()
  const candidates = useCoordinatorCandidates()
  const createMutation = useCreateMinistry()
  const updateMutation = useUpdateMinistry()
  const isPending = createMutation.isPending || updateMutation.isPending

  const originalIds = useMemo(
    () => currentCoordinators.map((person) => person.id),
    [currentCoordinators]
  )

  const initialImagePath = ministry
    ? ministry.image_url
    : DEFAULT_MINISTRY_IMAGES[0].path
  const [image, setImage] = useState<ImageSelection>({
    kind: "path",
    path: initialImagePath,
  })

  const form = useForm<MinistryInput>({
    resolver: zodResolver(ministrySchema),
    defaultValues: {
      name: ministry?.ministry_name ?? "",
      description: ministry?.ministry_description ?? "",
      coordinatorIds: originalIds,
    },
  })

  const { isDirty } = form.formState
  const imageChanged =
    image.kind === "upload" || image.path !== initialImagePath
  useEffect(() => {
    onDirtyChange(isDirty || imageChanged)
  }, [isDirty, imageChanged, onDirtyChange])

  // Someone whose role changed since being assigned still has to be listed,
  // so they can be seen and removed.
  const people = useMemo(() => {
    if (!candidates.data) return undefined
    const ids = new Set(candidates.data.map((person) => person.id))
    return [
      ...candidates.data,
      ...currentCoordinators.filter((person) => !ids.has(person.id)),
    ]
  }, [candidates.data, currentCoordinators])

  const onSubmit = (values: MinistryInput) => {
    const fields = {
      name: values.name.trim(),
      description: values.description.trim(),
      image,
    }

    if (!ministry) {
      createMutation.mutate(
        { ...fields, coordinatorIds: values.coordinatorIds },
        { onSuccess: onDone }
      )
      return
    }

    const selected = new Set(values.coordinatorIds)
    const original = new Set(originalIds)
    updateMutation.mutate(
      {
        ...fields,
        ministryId: ministry.id,
        addCoordinatorIds: values.coordinatorIds.filter(
          (id) => !original.has(id)
        ),
        removeCoordinatorIds: originalIds.filter((id) => !selected.has(id)),
      },
      { onSuccess: onDone }
    )
  }

  return (
    <>
      <form
        id={FORM_ID}
        className="flex min-h-0 flex-col gap-5 overflow-y-auto px-6 py-5"
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        <Field>
          <FieldLabel>Ministry image</FieldLabel>
          <ImagePickerField
            label="Ministry image"
            value={image}
            onChange={setImage}
            savedPath={ministry?.image_url}
            disabled={isPending}
          />
        </Field>

        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="ministry-name">Ministry name</FieldLabel>
              <Input
                {...field}
                id="ministry-name"
                placeholder="e.g. Music Ministry"
                aria-invalid={fieldState.invalid}
                disabled={isPending}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="ministry-description">
                Description{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Textarea
                {...field}
                id="ministry-description"
                placeholder="What does this ministry do? (up to 128 characters)"
                aria-invalid={fieldState.invalid}
                disabled={isPending}
                className="min-h-20 resize-none"
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Controller
          name="coordinatorIds"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Coordinators</FieldLabel>
              <FieldDescription className="text-xs">
                They run the ministry's groups, members and permissions.
              </FieldDescription>
              <SelectedPeople
                people={people}
                isLoading={candidates.isLoading}
                isError={candidates.isError}
                selectedIds={field.value}
                onChange={field.onChange}
                currentUserId={user?.id}
                addLabel="Add coordinators"
                emptyHint="No coordinators yet. Add at least one."
                pickerEmptyText="No admins or coordinators yet."
                disabled={isPending}
                invalid={fieldState.invalid}
              />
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
          {isPending && <Spinner />}
          {ministry ? "Save" : "Create"}
        </Button>
      </DialogFooter>
    </>
  )
}
