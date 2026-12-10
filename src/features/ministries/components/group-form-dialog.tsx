import { useEffect, useState } from "react"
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
import { Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { ImagePickerField } from "@/features/ministries/components/image-picker-field"
import { SelectedPeople } from "@/features/ministries/components/selected-people"
import {
  useCreateGroup,
  useGroupMemberCandidates,
  useUpdateGroup,
} from "@/features/ministries/hooks/use-groups"
import { useDiscardGuard } from "@/features/ministries/hooks/use-discard-guard"
import {
  groupSchema,
  type GroupInput,
} from "@/features/ministries/schemas/ministry.schema"
import type { ImageSelection } from "@/features/ministries/types/ministry.types"
import { DEFAULT_MINISTRY_IMAGES } from "@/features/ministries/utils/ministry.utils"

const FORM_ID = "group-form"

type EditableGroup = {
  id: string
  name: string
  description: string | null
  image_url: string | null
}

interface GroupFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  ministryId: string
  ministryName: string
  /** Present when editing. */
  group?: EditableGroup
  onCreated?: (groupId: string) => void
}

/**
 * Create a group (with its first members) or edit one's details. Members of an
 * existing group are managed from its Members tab; deleting lives in the
 * group's ⋯ menu.
 */
export function GroupFormDialog({
  open,
  onOpenChange,
  ministryId,
  ministryName,
  group,
  onCreated,
}: GroupFormDialogProps) {
  const guard = useDiscardGuard(onOpenChange)

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={guard.onOpenChange}
        disablePointerDismissal
      >
        <DialogContent className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 p-0 text-primary sm:max-w-xl">
          <DialogHeader className="gap-0.5 border-b px-6 py-5">
            <DialogTitle className="text-xl font-bold text-primary">
              {group ? "Edit Group" : "Create Group"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {group ? `${group.name} · ${ministryName}` : `In ${ministryName}`}
            </DialogDescription>
          </DialogHeader>
          {open && (
            <GroupForm
              ministryId={ministryId}
              group={group}
              onDone={guard.close}
              onDirtyChange={guard.setDirty}
              onCreated={onCreated}
            />
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDialog {...guard.confirmProps} />
    </>
  )
}

function GroupForm({
  ministryId,
  group,
  onDone,
  onDirtyChange,
  onCreated,
}: {
  ministryId: string
  group?: EditableGroup
  onDone: () => void
  onDirtyChange: (dirty: boolean) => void
  onCreated?: (groupId: string) => void
}) {
  const { user } = useAuth()
  const createMutation = useCreateGroup()
  const updateMutation = useUpdateGroup()
  const candidates = useGroupMemberCandidates(ministryId, !group)
  const isPending = createMutation.isPending || updateMutation.isPending

  const [memberIds, setMemberIds] = useState<string[]>([])
  const initialImagePath = group
    ? group.image_url
    : DEFAULT_MINISTRY_IMAGES[0].path
  const [image, setImage] = useState<ImageSelection>({
    kind: "path",
    path: initialImagePath,
  })

  const form = useForm<GroupInput>({
    resolver: zodResolver(groupSchema),
    defaultValues: {
      name: group?.name ?? "",
      description: group?.description ?? "",
    },
  })

  const { isDirty } = form.formState
  const imageChanged =
    image.kind === "upload" || image.path !== initialImagePath
  const otherChanges = imageChanged || memberIds.length > 0
  useEffect(() => {
    onDirtyChange(isDirty || otherChanges)
  }, [isDirty, otherChanges, onDirtyChange])

  const onSubmit = (values: GroupInput) => {
    const fields = {
      name: values.name.trim(),
      description: values.description.trim(),
      image,
    }

    if (group) {
      updateMutation.mutate(
        { ...fields, groupId: group.id },
        { onSuccess: onDone }
      )
    } else {
      createMutation.mutate(
        { ...fields, ministryId, memberIds },
        {
          onSuccess: ({ id }) => {
            onDone()
            onCreated?.(id)
          },
        }
      )
    }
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
          <FieldLabel>Group image</FieldLabel>
          <ImagePickerField
            label="Group image"
            value={image}
            onChange={setImage}
            savedPath={group?.image_url}
            disabled={isPending}
          />
        </Field>

        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="group-name">Group name</FieldLabel>
              <Input
                {...field}
                id="group-name"
                placeholder="e.g. Choir"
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
              <FieldLabel htmlFor="group-description">
                Description{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Textarea
                {...field}
                id="group-description"
                placeholder="What is this group for? (up to 128 characters)"
                aria-invalid={fieldState.invalid}
                disabled={isPending}
                className="min-h-20 resize-none"
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        {!group && (
          <Field>
            <FieldLabel>
              Members{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </FieldLabel>
            <SelectedPeople
              people={candidates.data}
              isLoading={candidates.isLoading}
              isError={candidates.isError}
              selectedIds={memberIds}
              onChange={setMemberIds}
              currentUserId={user?.id}
              addLabel="Add members"
              emptyHint="You can add members now or later from the Members tab."
              pickerEmptyText="There's no one to add yet."
              disabled={isPending}
            />
          </Field>
        )}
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
          {group ? "Save" : "Create"}
        </Button>
      </DialogFooter>
    </>
  )
}
