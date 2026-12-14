import { useState } from "react"
import { Icon } from "@iconify/react"

import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  useCancelFamilyInvitation,
  useFamilyInvitations,
  useRespondToFamilyInvitation,
} from "@/features/profile/hooks/use-family"
import type { FamilyInvitation } from "@/features/profile/services/family.service"
import {
  expiresInText,
  linkSummary,
  linkWarning,
} from "@/features/profile/utils/family"

/**
 * Pending family-link invitations: those waiting on you (accept or decline)
 * and those you sent (cancel). Renders nothing when there are none.
 */
export function FamilyInvitations() {
  const { data } = useFamilyInvitations()
  if (!data?.length) return null

  return (
    <section aria-label="Invitations" className="flex flex-col gap-2">
      <h2 className="px-1 text-sm font-semibold tracking-wide text-primary/70 uppercase">
        Invitations
      </h2>
      <ul className="divide-y divide-brand-outline overflow-hidden rounded-2xl border border-brand-outline bg-white shadow-card">
        {data.map((invitation) => (
          <li key={invitation.id} className="px-4 py-4">
            {invitation.direction === "received" ? (
              <ReceivedInvitation invitation={invitation} />
            ) : (
              <SentInvitation invitation={invitation} />
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

function ReceivedInvitation({ invitation }: { invitation: FamilyInvitation }) {
  const respond = useRespondToFamilyInvitation()
  const [answer, setAnswer] = useState<"accept" | "decline" | null>(null)
  const [confirming, setConfirming] = useState(false)
  const warning = linkWarning(invitation)
  const who = invitation.other_name ? `${invitation.other_name}'s` : "their"

  const send = (accept: boolean) => {
    setAnswer(accept ? "accept" : "decline")
    respond.mutate(
      { invitationId: invitation.id, accept },
      {
        onSettled: () => {
          setAnswer(null)
          setConfirming(false)
        },
      }
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-primary">
          <Icon icon="mingcute:link-line" className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-primary">
            {invitation.other_name ?? "Someone"} invited you to link families
          </p>
          <p className="text-sm text-muted-foreground">
            {linkSummary(invitation)}
          </p>
        </div>
      </div>
      {warning && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200">
          {warning}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          variant="outline"
          disabled={respond.isPending}
          onClick={() => send(false)}
        >
          {answer === "decline" && <Spinner />}
          Decline
        </Button>
        <Button
          disabled={respond.isPending}
          onClick={() => setConfirming(true)}
        >
          Accept
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Combine families?"
        description={`Your family and ${who} family will become one household that you both manage. Everyone is kept and nothing is deleted.`}
        confirmText="Combine"
        isPending={answer === "accept"}
        onConfirm={() => send(true)}
      />
    </div>
  )
}

function SentInvitation({ invitation }: { invitation: FamilyInvitation }) {
  const cancel = useCancelFamilyInvitation()
  const expires = expiresInText(invitation.expires_at)

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-primary">
        <Icon icon="mingcute:mail-send-line" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2">
          <span className="truncate font-medium text-primary">
            {invitation.email ?? invitation.other_name ?? "Invitation sent"}
          </span>
          <Badge className="h-6 shrink-0 bg-amber-50 px-2.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
            Pending
          </Badge>
        </p>
        <p className="text-sm text-muted-foreground">
          {expires
            ? `Waiting for a response · ${expires}`
            : "Waiting for a response"}
        </p>
      </div>
      <Button
        variant="outline"
        disabled={cancel.isPending}
        onClick={() => cancel.mutate(invitation.id)}
      >
        {cancel.isPending && <Spinner />}
        Cancel invitation
      </Button>
    </div>
  )
}
