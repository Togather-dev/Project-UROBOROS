import { supabase } from "@/lib/supabase"

/**
 * The signed-in user's enabled permission keys: their role's settings with
 * any per-user override applied on top. The database is the real gate; the
 * UI only uses this to decide what to show.
 */
export async function getMyPermissions() {
  const { data, error } = await supabase.rpc("get_my_permissions")
  if (error) throw error
  return data
}
