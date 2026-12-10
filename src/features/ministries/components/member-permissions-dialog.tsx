import { useState } from "react"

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
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { useSetGroupMemberPermissions } from "@/features/ministries/hooks/use-groups"
import type {
  GroupMember,
  GroupMemberPermissionValues,
} from "@/features/ministries/types/ministry.types"
import {
  GROUP_PERMISSIONS,
  toPermissionValues,
} from "@/features/ministries/utils/ministry.utils"
import { fullName } from "@/lib/format"

interface MemberPermissionsDialogProps {
  member: GroupMember | null
  groupName: string
  ministryName: string
  /** Coordinators (and holders of ministries.manage) edit; others only read. */
  canEdit: boolean
  onOpenChange: (open: boolean) => void
}

/** One member's five switches in one group. */
export function MemberPermissionsDialog({
  member,
  groupName,
  ministryName,
  canEdit,
  onOpenChange,
}: MemberPermissionsDialogProps) {
  return (
    <Dialog open={Boolean(member)} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 p-0 text-primary sm:max-w-md">
        <DialogHeader className="border-b px-6 py-5">
          <DialogTitle>Member permissions</DialogTitle>
          <DialogDescription className="text-xs">
            What this member can do in {groupName}.
          </DialogDescription>
        </DialogHeader>
        {member && (
          <PermissionsForm
            key={member.id}
            member={member}
            groupName={groupName}
            ministryName={ministryName}
            canEdit={canEdit}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function PermissionsForm({
  member,
  groupName,
  ministryName,
  canEdit,
  onDone,
}: {
  member: GroupMember
  groupName: string
  ministryName: string
  canEdit: boolean
  onDone: () => void
}) {
  const save = useSetGroupMemberPermissions()
  const saved = toPermissionValues(member)
  // Only the switches that were touched; the rest follow the server.
  const [draft, setDraft] = useState<Partial<GroupMemberPermissionValues>>({})
  const values = { ...saved, ...draft }
  const isDirty = GROUP_PERMISSIONS.some(
    ({ column }) => values[column] !== saved[column]
  )

  return (
    <>
      <div className="flex flex-col gap-5 px-6 py-5">
        <div className="flex items-center gap-3 rounded-xl border border-brand-outline bg-brand-surface/60 p-3">
          <UserAvatar person={member.user} size="lg" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{fullName(member.user)}</p>
            <p className="truncate text-xs text-muted-foreground">
              {ministryName} › {groupName}
            </p>
          </div>
        </div>

        <FieldGroup className="gap-4">
          {GROUP_PERMISSIONS.map((permission) => {
            const id = `permission-${permission.column}`
            return (
              <Field key={permission.column} orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor={id}>{permission.name}</FieldLabel>
                  <FieldDescription className="text-xs">
                    {permission.description(groupName)}
                  </FieldDescription>
                </FieldContent>
                <Switch
                  id={id}
                  checked={values[permission.column]}
                  disabled={!canEdit || save.isPending}
                  onCheckedChange={(checked) =>
                    setDraft((current) => ({
                      ...current,
                      [permission.column]: checked,
                    }))
                  }
                />
              </Field>
            )
          })}
        </FieldGroup>

        {!canEdit && (
          <p className="text-xs text-muted-foreground">
            Only this ministry's coordinators can change member permissions.
          </p>
        )}
      </div>

      <DialogFooter className="m-0 rounded-none border-t bg-transparent px-6 py-4">
        <DialogClose
          render={
            <Button variant="outline" disabled={save.isPending}>
              {canEdit ? "Cancel" : "Close"}
            </Button>
          }
        />
        {canEdit && (
          <Button
            disabled={!isDirty || save.isPending}
            onClick={() =>
              save.mutate(
                { memberId: member.id, permissions: values },
                { onSuccess: onDone }
              )
            }
          >
            {save.isPending && <Spinner />}
            Save changes
          </Button>
        )}
      </DialogFooter>
    </>
  )
}
