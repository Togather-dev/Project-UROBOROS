import { supabase } from "@/lib/supabase"

export async function signInWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
  })

  if (error) throw error
}