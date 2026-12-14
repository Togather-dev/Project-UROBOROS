import { useState } from "react"
import { Icon } from "@iconify/react"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import PageLayout from "@/components/layout/page-layout"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { FamilyInvitations } from "@/features/profile/components/family/family-invitations"
import {
  FamilyMemberDialog,
  type MemberDialogState,
} from "@/features/profile/components/family/family-member-dialog"
import {
  FamilySection,
  type FamilyMemberData,
} from "@/features/profile/components/family/family-section"
import { InviteFamilyDialog } from "@/features/profile/components/family/invite-family-dialog"
import { SettingsGroup } from "@/features/profile/components/settings-group"
import { SettingsRow } from "@/features/profile/components/settings-row"
import {
  useFamily,
  useRemoveChild,
  useRemoveParent,
} from "@/features/profile/hooks/use-family"
import type {
  FamilyChild,
  FamilyParent,
} from "@/features/profile/services/family.service"
import { fullName } from "@/lib/format"

type Removal =
  | { kind: "guardian"; member: FamilyParent }
  | { kind: "child"; member: FamilyChild }

function toGuardian(
  parent: FamilyParent,
  currentUserId: string | undefined
): FamilyMemberData {
  const hasAccount = Boolean(parent.parishioner_id)

  // A guardian with an account manages the household too; a hand-added one is
  // only a record. Say which, so a linked spouse isn't mistaken for a duplicate.
  return {
    id: parent.id,
    firstName: parent.first_name,
    lastName: parent.last_name,
    name: fullName(parent),
    hasAccount,
    subtitle:
      [hasAccount ? null : "Added manually", parent.mobile_number]
        .filter(Boolean)
        .join(" · ") || undefined,
    isYou: parent.parishioner_id === currentUserId,
    canEdit: !hasAccount,
  }
}

function toChild(child: FamilyChild): FamilyMemberData {
  return {
    id: child.id,
    firstName: child.first_name,
    lastName: child.last_name,
    name: fullName(child),
  }
}

/** Profile › Family: your household's guardians and children, and invitations. */
export default function FamilyPage() {
  const { user } = useAuth()
  const { data, isPending, isError, refetch } = useFamily()
  const removeParent = useRemoveParent()
  const removeChild = useRemoveChild()
  const [dialog, setDialog] = useState<MemberDialogState | null>(null)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [removal, setRemoval] = useState<Removal | null>(null)

  const parents = data?.parents ?? []
  const children = data?.children ?? []

  const confirmRemoval = () => {
    if (!removal) return
    const options = { onSettled: () => setRemoval(null) }
    if (removal.kind === "guardian")
      removeParent.mutate(removal.member.id, options)
    else removeChild.mutate(removal.member.id, options)
  }

  return (
    <PageLayout
      title="Family"
      description="The people in your household, for event registration."
      back={{ to: "/profile", label: "Back to profile" }}
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        {isPending ? (
          <div className="flex flex-col gap-6" aria-busy="true">
            {[0, 1].map((section) => (
              <div key={section} className="flex flex-col gap-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-36 w-full rounded-2xl" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <Empty className="border border-dashed border-brand-outline">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Icon icon="mingcute:warning-line" />
              </EmptyMedia>
              <EmptyTitle>Couldn't load your family</EmptyTitle>
              <EmptyDescription>
                Check your connection and try again.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <>
            <FamilyInvitations />

            <FamilySection
              title="Guardians"
              noun="guardian"
              icon="mingcute:user-3-line"
              members={parents.map((parent) => toGuardian(parent, user?.id))}
              emptyTitle="No guardians yet"
              emptyHint="Add a parent or guardian to your family."
              onAdd={() => setDialog({ kind: "guardian" })}
              onEdit={(id) => {
                const parent = parents.find((p) => p.id === id)
                if (!parent) return
                setDialog({
                  kind: "guardian",
                  member: {
                    id: parent.id,
                    firstName: parent.first_name,
                    lastName: parent.last_name,
                    mobileNumber: parent.mobile_number,
                  },
                })
              }}
              onRemove={(id) => {
                const parent = parents.find((p) => p.id === id)
                if (parent) setRemoval({ kind: "guardian", member: parent })
              }}
            />

            <FamilySection
              title="Children"
              noun="child"
              icon="mingcute:baby-line"
              members={children.map(toChild)}
              emptyTitle="No children yet"
              emptyHint="Add a child to register them for events."
              onAdd={() => setDialog({ kind: "child" })}
              onEdit={(id) => {
                const child = children.find((c) => c.id === id)
                if (!child) return
                setDialog({
                  kind: "child",
                  member: {
                    id: child.id,
                    firstName: child.first_name,
                    lastName: child.last_name,
                  },
                })
              }}
              onRemove={(id) => {
                const child = children.find((c) => c.id === id)
                if (child) setRemoval({ kind: "child", member: child })
              }}
            />

            <SettingsGroup title="Link a household">
              <SettingsRow
                icon="mingcute:user-add-2-line"
                title="Invite Family Member"
                subtitle="Combine households with a spouse or partner who already has an account."
                onClick={() => setInviteOpen(true)}
              />
            </SettingsGroup>
          </>
        )}
      </div>

      <FamilyMemberDialog state={dialog} onClose={() => setDialog(null)} />
      <InviteFamilyDialog open={inviteOpen} onOpenChange={setInviteOpen} />
      <ConfirmDialog
        open={removal !== null}
        onOpenChange={(open) => {
          if (!open) setRemoval(null)
        }}
        title={`Remove ${removal ? fullName(removal.member) : ""}?`}
        description={
          removal?.kind === "guardian" && removal.member.parishioner_id
            ? "They'll be removed from your family but keep their own account. The children stay here."
            : "This can't be undone."
        }
        confirmText="Remove"
        destructive
        isPending={removeParent.isPending || removeChild.isPending}
        onConfirm={confirmRemoval}
      />
    </PageLayout>
  )
}
