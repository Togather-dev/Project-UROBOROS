import { useState } from "react"
import { Icon } from "@iconify/react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { MinistryImage } from "@/features/ministries/components/ministry-image"
import { useSetFormAudience } from "@/features/ministries/forms/hooks/use-forms"
import type {
  FormAudienceType,
  FormsAccess,
  MinistryForm,
} from "@/features/ministries/forms/types/form.types"
import { toAudience } from "@/features/ministries/forms/utils/form.utils"
import { useMinistryGroups } from "@/features/ministries/hooks/use-groups"
import {
  embeddedCount,
  plural,
} from "@/features/ministries/utils/ministry.utils"
import { cn } from "@/lib/utils"

interface ShareFormDialogProps {
  form: MinistryForm | null
  ministryId: string
  ministryName: string
  access: FormsAccess
  onOpenChange: (open: boolean) => void
}

/** Who can see and answer a form: the whole ministry, or chosen groups. */
export function ShareFormDialog({
  form,
  onOpenChange,
  ...props
}: ShareFormDialogProps) {
  return (
    <Dialog open={form !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 p-0 text-primary sm:max-w-lg">
        <DialogHeader className="gap-0.5 border-b px-4 py-5 sm:px-6">
          <DialogTitle className="text-xl font-bold text-primary">
            Share form
          </DialogTitle>
          <DialogDescription className="truncate text-xs">
            Choose who can see and answer “{form?.title}”.
          </DialogDescription>
        </DialogHeader>
        {/* Remounts per form, so it starts from the saved audience. */}
        {form && (
          <ShareFormBody
            key={form.id}
            form={form}
            onDone={() => onOpenChange(false)}
            {...props}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ShareFormBody({
  form,
  ministryId,
  ministryName,
  access,
  onDone,
}: Omit<ShareFormDialogProps, "form" | "onOpenChange"> & {
  form: MinistryForm
  onDone: () => void
}) {
  const saved = toAudience(form)
  // Only the ministry's managers may share with everyone (RLS agrees).
  const canShareWithAll = access.isMinistryManager
  const [type, setType] = useState<FormAudienceType>(
    canShareWithAll ? saved.type : "selected_groups"
  )
  const [groupIds, setGroupIds] = useState<string[]>(saved.groupIds)
  const groups = useMinistryGroups(ministryId)
  const save = useSetFormAudience()

  // Members only see the groups where they hold "Manage forms".
  const offered = (groups.data ?? []).filter(
    (group) =>
      access.isMinistryManager || access.manageFormsGroupIds.has(group.id)
  )

  const toggle = (groupId: string, checked: boolean) =>
    setGroupIds((previous) =>
      checked
        ? [...previous, groupId]
        : previous.filter((value) => value !== groupId)
    )

  const invalid = type === "selected_groups" && groupIds.length === 0

  return (
    <>
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-4 py-5 sm:px-6">
        <RadioGroup
          value={type}
          onValueChange={(value) => setType(value as FormAudienceType)}
          className="gap-2"
        >
          {canShareWithAll && (
            <AudienceOption
              value="all_groups"
              checked={type === "all_groups"}
              icon="mingcute:church-line"
              title="Whole ministry"
              description={`Every group in ${ministryName}`}
            />
          )}
          <AudienceOption
            value="selected_groups"
            checked={type === "selected_groups"}
            icon="mingcute:group-2-line"
            title="Selected groups"
            description={
              groupIds.length
                ? `${plural(groupIds.length, "group")} selected`
                : "Only members of the groups you pick"
            }
          />
        </RadioGroup>

        {type === "selected_groups" && (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Groups
            </p>
            {groups.isLoading ? (
              Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl" />
              ))
            ) : groups.isError ? (
              <p className="text-sm text-destructive">Unable to load groups.</p>
            ) : offered.length === 0 ? (
              <p className="rounded-xl border border-dashed border-brand-outline p-4 text-center text-sm text-muted-foreground">
                This ministry has no groups yet.
              </p>
            ) : (
              <ul className="flex flex-col gap-1">
                {offered.map((group) => {
                  const id = `share-group-${group.id}`
                  return (
                    <li
                      key={group.id}
                      className="flex items-center gap-3 rounded-xl border border-brand-outline pl-3 transition-colors has-data-checked:border-primary/30 has-data-checked:bg-brand-tint"
                    >
                      <Checkbox
                        id={id}
                        checked={groupIds.includes(group.id)}
                        onCheckedChange={(checked) => toggle(group.id, checked)}
                        disabled={save.isPending}
                      />
                      <label
                        htmlFor={id}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2.5 pr-3"
                      >
                        <MinistryImage
                          path={group.image_url}
                          shape="circle"
                          className="size-9"
                        />
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate text-sm font-medium text-primary">
                            {group.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {plural(embeddedCount(group.memberCount), "member")}
                          </span>
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      <DialogFooter className="m-0 flex-row gap-3 rounded-none border-t bg-transparent px-4 py-4 sm:px-6">
        <DialogClose
          render={
            <Button variant="outline" disabled={save.isPending}>
              Cancel
            </Button>
          }
        />
        <Button
          disabled={invalid || save.isPending}
          onClick={() =>
            save.mutate(
              {
                formId: form.id,
                audienceType: type,
                groupIds: type === "selected_groups" ? groupIds : [],
              },
              { onSuccess: onDone }
            )
          }
        >
          {save.isPending && <Spinner />}
          Save
        </Button>
      </DialogFooter>
    </>
  )
}

function AudienceOption({
  value,
  checked,
  icon,
  title,
  description,
}: {
  value: FormAudienceType
  checked: boolean
  icon: string
  title: string
  description: string
}) {
  const id = `audience-${value}`
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-xl border border-brand-outline p-3 transition-colors hover:bg-brand-surface",
        checked && "border-primary/30 bg-brand-tint hover:bg-brand-tint"
      )}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white text-primary">
        <Icon icon={icon} className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium text-primary">{title}</span>
        <span className="text-xs text-muted-foreground">{description}</span>
      </span>
      <RadioGroupItem id={id} value={value} />
    </label>
  )
}
