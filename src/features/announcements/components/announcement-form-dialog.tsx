import { zodResolver } from "@hookform/resolvers/zod"
import { Icon } from "@iconify/react"
import { Controller, useForm, useWatch } from "react-hook-form"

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
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { AnnouncementAttachmentsField } from "@/features/announcements/components/announcement-attachments-field"
import { useAnnouncementScope } from "@/features/announcements/context/announcement-scope"
import {
  useCreateAnnouncement,
  useUpdateAnnouncement,
} from "@/features/announcements/hooks/use-announcements"
import {
  announcementSchema,
  type AnnouncementInput,
} from "@/features/announcements/schemas/announcement.schema"
import type { Announcement } from "@/features/announcements/types/announcement.types"
import {
  ATTACHMENT_TYPE_LABELS,
  ATTACHMENT_TYPE_OPTIONS,
  attachmentTypeOf,
  inferAttachmentType,
  type AttachmentType,
} from "@/features/announcements/utils/attachments"

const FORM_ID = "announcement-form"

/** The two rounded beige boxes the dialog is built from, as on Staging. */
const BOX_CLASS =
  "rounded-xl border border-brand-outline bg-brand-surface/40 px-6 py-4"

interface AnnouncementFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Present when editing. */
  announcement?: Announcement
  /** Attachment type a new post starts with (the photo button uses "images"). */
  initialType?: AttachmentType
}

export function AnnouncementFormDialog({
  open,
  onOpenChange,
  announcement,
  initialType = "none",
}: AnnouncementFormDialogProps) {
  const isEditing = Boolean(announcement)
  const scope = useAnnouncementScope()

  return (
    // No dismissal on outside click, so a stray click can't discard a draft.
    <Dialog open={open} onOpenChange={onOpenChange} disablePointerDismissal>
      <DialogContent
        showCloseButton={false}
        className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 p-0 text-primary sm:max-w-xl"
      >
        <DialogHeader className="gap-0.5 border-b px-6 py-5 sm:px-8">
          <DialogTitle className="text-2xl font-bold text-primary">
            {isEditing ? "Edit Announcement" : "Create Announcement"}
          </DialogTitle>
          <DialogDescription className="text-xs text-primary/60">
            {isEditing
              ? "Edit your announcement."
              : scope.kind === "group"
                ? `Only members of ${scope.groupName} will see it.`
                : "Create Announcement Publicly"}
          </DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so every opening starts from fresh values. */}
        {open && (
          <AnnouncementForm
            announcement={announcement}
            initialType={initialType}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function AnnouncementForm({
  announcement,
  initialType,
  onDone,
}: {
  announcement?: Announcement
  initialType: AttachmentType
  onDone: () => void
}) {
  const existingFiles = announcement?.announcement_files ?? []
  const createMutation = useCreateAnnouncement()
  const updateMutation = useUpdateAnnouncement()
  const isPending = createMutation.isPending || updateMutation.isPending

  const form = useForm<AnnouncementInput>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: announcement?.title ?? "",
      content: announcement?.content ?? "",
      attachmentType: announcement
        ? inferAttachmentType(existingFiles)
        : initialType,
      newFiles: [],
      keptFileIds: existingFiles.map((file) => file.id),
    },
  })

  const attachmentType = useWatch({
    control: form.control,
    name: "attachmentType",
  })
  const keptFileIds = useWatch({ control: form.control, name: "keptFileIds" })
  const { errors } = form.formState

  /**
   * Existing files only count while their type is selected, so switching the
   * type away and back restores them instead of losing them.
   */
  const keptFilesOfType = (type: AttachmentType) =>
    existingFiles.filter(
      (file) =>
        keptFileIds.includes(file.id) && attachmentTypeOf(file.type) === type
    )

  const changeAttachmentType = (type: AttachmentType) => {
    form.setValue("attachmentType", type)
    form.setValue("newFiles", [])
    form.setValue(
      "keptFileIds",
      existingFiles
        .filter((file) => attachmentTypeOf(file.type) === type)
        .map((file) => file.id)
    )
    form.clearErrors("newFiles")
  }

  const onSubmit = (values: AnnouncementInput) => {
    const keptIds = new Set(
      values.attachmentType === "none"
        ? []
        : keptFilesOfType(values.attachmentType).map((file) => file.id)
    )
    const payload = {
      title: values.title.trim(),
      content: values.content.trim(),
      newFiles: values.attachmentType === "none" ? [] : values.newFiles,
      removedFileIds: existingFiles
        .filter((file) => !keptIds.has(file.id))
        .map((file) => file.id),
    }

    if (announcement) {
      updateMutation.mutate(
        { ...payload, id: announcement.id },
        { onSuccess: onDone }
      )
    } else {
      createMutation.mutate(payload, { onSuccess: onDone })
    }
  }

  return (
    <>
      <form
        id={FORM_ID}
        className="flex min-h-0 flex-col gap-5 overflow-y-auto px-6 py-5 sm:px-8"
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        {/* Title + body */}
        <div className="flex flex-col gap-2">
          <div className={BOX_CLASS}>
            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Input
                  {...field}
                  aria-label="Announcement title"
                  aria-invalid={fieldState.invalid}
                  placeholder="Announcement Title"
                  disabled={isPending}
                  className="h-10 rounded-none border-0 bg-transparent px-0 text-base font-bold text-primary shadow-none placeholder:text-primary/60 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent"
                />
              )}
            />
            <Separator className="bg-brand-outline" />
            <Controller
              name="content"
              control={form.control}
              render={({ field, fieldState }) => (
                <Textarea
                  {...field}
                  aria-label="Announcement body"
                  aria-invalid={fieldState.invalid}
                  placeholder="Announcement body..."
                  disabled={isPending}
                  className="min-h-28 resize-none rounded-none border-0 bg-transparent px-0 text-primary shadow-none placeholder:text-primary/60 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent"
                />
              )}
            />
          </div>
          <FieldError errors={[errors.title, errors.content]} />
        </div>

        {/* Attachments */}
        <div className="flex flex-col gap-2">
          <div className={`${BOX_CLASS} flex flex-col gap-3`}>
            <p className="text-xs text-primary">
              <span className="font-bold">Attachment:</span>{" "}
              {ATTACHMENT_TYPE_LABELS[attachmentType]}
            </p>

            <ToggleGroup
              value={[attachmentType]}
              onValueChange={(value) => {
                const next = value[0] as AttachmentType | undefined
                if (next && next !== attachmentType) changeAttachmentType(next)
              }}
              disabled={isPending}
              aria-label="Attachment type"
            >
              {ATTACHMENT_TYPE_OPTIONS.map((option) => (
                <Tooltip key={option.value}>
                  <TooltipTrigger
                    render={
                      <ToggleGroupItem
                        value={option.value}
                        aria-label={option.label}
                        className="h-9 rounded-xl bg-brand-tint px-3.5 text-primary hover:bg-brand-tint/70 hover:text-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                      />
                    }
                  >
                    <Icon icon={option.icon} className="size-5" />
                  </TooltipTrigger>
                  <TooltipContent>{option.label}</TooltipContent>
                </Tooltip>
              ))}
            </ToggleGroup>

            {attachmentType !== "none" && (
              <>
                <Separator className="bg-brand-outline" />
                <Controller
                  name="newFiles"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <AnnouncementAttachmentsField
                      type={attachmentType}
                      newFiles={field.value}
                      onNewFilesChange={(files) => {
                        field.onChange(files)
                        if (form.formState.isSubmitted) form.trigger("newFiles")
                      }}
                      keptFiles={keptFilesOfType(attachmentType)}
                      onRemoveKeptFile={(id) => {
                        form.setValue(
                          "keptFileIds",
                          keptFileIds.filter((keptId) => keptId !== id)
                        )
                        if (form.formState.isSubmitted) form.trigger("newFiles")
                      }}
                      disabled={isPending}
                      invalid={fieldState.invalid}
                    />
                  )}
                />
              </>
            )}
          </div>
          <FieldError errors={[errors.newFiles]} />
        </div>
      </form>

      <DialogFooter className="m-0 flex-row gap-3 rounded-none border-t bg-transparent px-6 py-5 sm:px-8">
        <DialogClose
          render={
            <Button
              variant="outline"
              size="lg"
              className="h-11 flex-1"
              disabled={isPending}
            >
              Cancel
            </Button>
          }
        />
        <Button
          type="submit"
          form={FORM_ID}
          size="lg"
          className="h-11 flex-1"
          disabled={isPending}
        >
          {isPending && <Spinner />}
          {announcement
            ? isPending
              ? "Saving..."
              : "Save"
            : isPending
              ? "Posting..."
              : "Post"}
        </Button>
      </DialogFooter>
    </>
  )
}
