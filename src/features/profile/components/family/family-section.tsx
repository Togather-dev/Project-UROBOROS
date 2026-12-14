import { Icon } from "@iconify/react"

import { ActionMenu, ActionMenuItem } from "@/components/common/action-menu"
import { UserAvatar } from "@/components/common/UserAvatar"
import { Button } from "@/components/ui/button"

export type FamilyMemberData = {
  id: string
  firstName: string | null
  lastName: string | null
  name: string
  subtitle?: string
  /** A guardian with their own account: marked with a tick. */
  hasAccount?: boolean
  isYou?: boolean
  /** False hides Edit, e.g. a guardian whose details come from their own profile. */
  canEdit?: boolean
}

interface FamilySectionProps {
  title: string
  /** Singular noun for the actions: "guardian", "child". */
  noun: string
  icon: string
  members: FamilyMemberData[]
  emptyTitle: string
  emptyHint: string
  onAdd: () => void
  onEdit: (memberId: string) => void
  onRemove: (memberId: string) => void
}

/** Guardians or Children: a header with a count and Add, then the members. */
export function FamilySection({
  title,
  noun,
  icon,
  members,
  emptyTitle,
  emptyHint,
  onAdd,
  onEdit,
  onRemove,
}: FamilySectionProps) {
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="text-sm font-semibold tracking-wide text-primary/70 uppercase">
          {title}{" "}
          <span className="font-medium text-muted-foreground">
            {members.length}
          </span>
        </h2>
        <Button variant="outline" onClick={onAdd} aria-label={`Add ${noun}`}>
          <Icon icon="mingcute:add-line" />
          Add
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-brand-outline bg-white shadow-card">
        {members.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-tint text-primary">
              <Icon icon={icon} className="size-6" />
            </span>
            <p className="font-semibold text-primary">{emptyTitle}</p>
            <p className="text-sm text-muted-foreground">{emptyHint}</p>
          </div>
        ) : (
          <ul className="divide-y divide-brand-outline">
            {members.map((member) => (
              <li
                key={member.id}
                className="flex min-h-16 items-center gap-3 px-4 py-3"
              >
                <UserAvatar
                  person={{
                    first_name: member.firstName,
                    last_name: member.lastName,
                  }}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2">
                    <span className="truncate font-medium text-primary">
                      {member.name}
                      {member.isYou && (
                        <span className="font-normal text-muted-foreground">
                          {" "}
                          (You)
                        </span>
                      )}
                    </span>
                    {member.hasAccount && (
                      <span
                        className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-tint text-primary"
                        title="Has an app account"
                      >
                        <Icon
                          icon="mingcute:check-line"
                          className="size-3.5"
                          aria-hidden="true"
                        />
                        <span className="sr-only">Has an app account</span>
                      </span>
                    )}
                  </p>
                  {member.subtitle && (
                    <p className="truncate text-sm text-muted-foreground">
                      {member.subtitle}
                    </p>
                  )}
                </div>
                {!member.isYou && (
                  <ActionMenu
                    trigger="more"
                    label={`Manage ${member.name}`}
                    title={`Manage ${noun}`}
                  >
                    {member.canEdit !== false && (
                      <ActionMenuItem
                        icon="mingcute:edit-2-line"
                        title="Edit"
                        description={`Change this ${noun}'s details`}
                        onClick={() => onEdit(member.id)}
                      />
                    )}
                    <ActionMenuItem
                      icon="mingcute:delete-2-line"
                      title="Remove…"
                      description="Take them out of your family"
                      destructive
                      onClick={() => onRemove(member.id)}
                    />
                  </ActionMenu>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
