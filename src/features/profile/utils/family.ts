import type { FamilyInvitation } from "@/features/profile/services/family.service"

const DAY_MS = 24 * 60 * 60 * 1000

/** "Mary Jane" → trimmed, each word capitalised, as v2 stores names. */
export function formatName(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

/** What accepting an invitation does, in one sentence. */
export function linkSummary({
  other_name,
}: Pick<FamilyInvitation, "other_name">) {
  const who = other_name ? `${other_name}'s` : "their"
  return `Accepting combines your family and ${who} family into one household.`
}

/**
 * Both households hold people beyond the two account holders, where the same
 * child may have been added on both sides. Null when there's nothing to warn about.
 */
export function linkWarning({
  my_others,
  their_others,
}: Pick<FamilyInvitation, "my_others" | "their_others">) {
  if (my_others === 0 || their_others === 0) return null
  return "Both families already have other members. Everyone is kept and nothing is deleted; if someone was added twice, both entries will show."
}

/** How long a pending invitation has left, for the sender's list. */
export function expiresInText(expiresAt: string | null, now = new Date()) {
  if (!expiresAt) return ""

  const msLeft = new Date(expiresAt).getTime() - now.getTime()
  if (msLeft <= 0) return "Expired"
  if (msLeft < DAY_MS) return "Expires today"

  const days = Math.ceil(msLeft / DAY_MS)
  return `Expires in ${days} ${days === 1 ? "day" : "days"}`
}
