import type { User, UserRole } from "@/features/requests/types/users.types"
import { supabase } from "@/lib/supabase"

export async function getUsers(role: UserRole): Promise<User[]> {
  const { data, error } = await supabase
    .from("users")
    .select("id,first_name, last_name, email, mobile_number, role")
    .eq("role", role)
    .order("first_name", { ascending: true })
    .order("last_name", { ascending: true })

  if (error) throw error

  return data
}
