import { supabase } from "@/lib/supabase"

export async function signInWithMicrosoft() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "azure",
    options: {
      scopes: "email",
    },
  })

  if (error) throw error
}
