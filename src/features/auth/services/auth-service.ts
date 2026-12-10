import type { Session, User } from "@supabase/supabase-js"

import { supabase } from "@/lib/supabase"
import type { LoginInput } from "@/features/auth/schemas/loginSchema"

export type LoginResult = {
  user: User
  session: Session
}

export async function login({
  email,
  password,
}: LoginInput): Promise<LoginResult> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw error

  return { user: data.user, session: data.session }
}

export async function logout(): Promise<void> {
  const { error } = await supabase.auth.signOut()

  if (error) throw error
}

/** Reads the stored session, refreshing the access token when it has expired. */
export async function getSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession()

  if (error) throw error

  return data.session
}

/**
 * Fires on sign-in, sign-out, token refresh and changes made in another tab.
 * Returns the unsubscribe function.
 */
export function onAuthStateChange(
  callback: (session: Session | null) => void
): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session)
  })

  return () => data.subscription.unsubscribe()
}
