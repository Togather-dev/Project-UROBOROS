import { formatName } from "@/features/profile/utils/family"
import { PermissionDeniedError } from "@/lib/errors"
import { supabase } from "@/lib/supabase"

/** The signed-in user's household, through their own `parents` row. */
async function getFamilyId(userId: string) {
  const { data, error } = await supabase
    .from("parents")
    .select("family_id")
    .eq("parishioner_id", userId)
    .maybeSingle()
  if (error) throw error
  return data?.family_id ?? null
}

async function requireFamilyId(userId: string) {
  const familyId = await getFamilyId(userId)
  if (!familyId) throw new Error("No family found for this account.")
  return familyId
}

/** Guardians and children of the user's household, by first name. */
export async function getFamily(userId: string) {
  const familyId = await getFamilyId(userId)
  if (!familyId) return { parents: [], children: [] }

  const [parents, children] = await Promise.all([
    supabase
      .from("parents")
      .select(
        "id, first_name, last_name, mobile_number, parishioner_id, created_at"
      )
      .eq("family_id", familyId)
      .order("first_name"),
    supabase
      .from("children")
      .select("id, first_name, last_name, created_at")
      .eq("family_id", familyId)
      .order("first_name"),
  ])
  if (parents.error) throw parents.error
  if (children.error) throw children.error

  return { parents: parents.data, children: children.data }
}

export type Family = Awaited<ReturnType<typeof getFamily>>
export type FamilyParent = Family["parents"][number]
export type FamilyChild = Family["children"][number]

/**
 * A hand-added guardian has no account (no `parishioner_id`), so it exists
 * only for this family and stays editable and removable from here.
 */
export async function addParent({
  userId,
  firstName,
  lastName,
  mobileNumber,
}: {
  userId: string
  firstName: string
  lastName: string
  mobileNumber: string
}) {
  const familyId = await requireFamilyId(userId)
  const { error } = await supabase.from("parents").insert({
    family_id: familyId,
    first_name: formatName(firstName),
    last_name: formatName(lastName),
    mobile_number: mobileNumber.replace(/\s+/g, ""),
  })
  if (error) throw error
}

export async function updateParent({
  id,
  firstName,
  lastName,
  mobileNumber,
}: {
  id: string
  firstName: string
  lastName: string
  mobileNumber: string
}) {
  const { data, error } = await supabase
    .from("parents")
    .update({
      first_name: formatName(firstName),
      last_name: formatName(lastName),
      mobile_number: mobileNumber.replace(/\s+/g, ""),
    })
    .eq("id", id)
    .select("id")
  if (error) throw error
  if (data.length === 0) throw new PermissionDeniedError()
}

export async function addChild({
  userId,
  firstName,
  lastName,
}: {
  userId: string
  firstName: string
  lastName: string
}) {
  const familyId = await requireFamilyId(userId)
  const { error } = await supabase.from("children").insert({
    family_id: familyId,
    first_name: formatName(firstName),
    last_name: formatName(lastName),
  })
  if (error) throw error
}

export async function updateChild({
  id,
  firstName,
  lastName,
}: {
  id: string
  firstName: string
  lastName: string
}) {
  const { data, error } = await supabase
    .from("children")
    .update({
      first_name: formatName(firstName),
      last_name: formatName(lastName),
    })
    .eq("id", id)
    .select("id")
  if (error) throw error
  if (data.length === 0) throw new PermissionDeniedError()
}

/**
 * Removes a guardian. A hand-added one is deleted; one with their own account
 * is split into a family of their own and keeps the account. One server call,
 * because the split has to be atomic.
 */
export async function removeParent(id: string) {
  const { error } = await supabase.rpc("remove_family_parent", {
    p_parent_id: id,
  })
  if (error) throw error
}

export async function removeChild(id: string) {
  const { data, error } = await supabase
    .from("children")
    .delete()
    .eq("id", id)
    .select("id")
  if (error) throw error
  if (data.length === 0) throw new PermissionDeniedError()
}

/**
 * Asks another account to link families. The server looks them up by email
 * in the caller's own scope only, so an unknown address and one in another
 * scope fail with the same message.
 */
export async function inviteFamilyMember(email: string) {
  const { error } = await supabase.rpc("invite_family_member", {
    p_email: email.trim(),
  })
  if (error) throw error
}

/**
 * Pending invitations this account sent or received, with the size of the two
 * households each would combine. The recipient never sees the sender's email.
 */
export async function getFamilyInvitations() {
  const { data, error } = await supabase.rpc("get_family_invitations")
  if (error) throw error

  // A `returns table` column is typed non-null; narrow the nullable ones here.
  return data as (Omit<
    (typeof data)[number],
    "direction" | "other_name" | "email" | "expires_at"
  > & {
    direction: "sent" | "received"
    other_name: string | null
    email: string | null
    expires_at: string | null
  })[]
}

export type FamilyInvitation = Awaited<
  ReturnType<typeof getFamilyInvitations>
>[number]

/** The sender withdraws a pending invitation. */
export async function cancelFamilyInvitation(invitationId: string) {
  const { error } = await supabase.rpc("cancel_family_invitation", {
    p_invitation_id: invitationId,
  })
  if (error) throw error
}

/**
 * Accepts or declines. Accepting combines the two households: the inviter's
 * family stays and this account's guardians and children move into it.
 */
export async function respondToFamilyInvitation({
  invitationId,
  accept,
}: {
  invitationId: string
  accept: boolean
}) {
  const { error } = await supabase.rpc("respond_to_family_invitation", {
    p_invitation_id: invitationId,
    p_accept: accept,
  })
  if (error) throw error
}
