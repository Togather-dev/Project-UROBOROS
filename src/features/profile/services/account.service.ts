import { supabase } from "@/lib/supabase"

/** Checks the current password by signing in with it, then sets the new one. */
export async function updatePassword({
  email,
  currentPassword,
  newPassword,
}: {
  email: string
  currentPassword: string
  newPassword: string
}) {
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password: currentPassword,
  })
  if (signInError) throw new Error("Current password is incorrect.")

  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) throw error
}

/**
 * Adds a password to an account that signed up with Google or Microsoft.
 * `has_password` is stamped in metadata because setting a password doesn't
 * reliably add an email identity.
 */
export async function setPassword(newPassword: string) {
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
    data: { has_password: true },
  })
  if (error) throw error
}

/** Sends a confirmation link to the new address; the change applies once it's opened. */
export async function updateEmail(email: string) {
  const { error } = await supabase.auth.updateUser(
    { email: email.trim() },
    { emailRedirectTo: `${window.location.origin}/profile` }
  )
  if (error) throw error
}

/** Deletes the account server-side, then signs out locally. */
export async function deleteAccount() {
  const { error } = await supabase.functions.invoke("delete-account")
  if (error) throw error
  await supabase.auth.signOut()
}
