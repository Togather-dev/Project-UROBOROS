import { PermissionDeniedError } from "@/lib/errors"
import { supabase } from "@/lib/supabase"

const CATEGORY_SELECT =
  "id, name, created_at, creator_id, creator:users!creator_id(first_name,last_name)"

export async function getCategories() {
  const { data, error } = await supabase
    .from("event_categories")
    .select(CATEGORY_SELECT)
    .order("created_at", { ascending: false })
  if (error) throw error
  return data
}

export async function createCategory({
  name,
  userId,
}: {
  name: string
  userId: string
}) {
  const { error } = await supabase
    .from("event_categories")
    .insert({ name, creator_id: userId })
  if (error) throw error
}

export async function updateCategory({
  id,
  name,
}: {
  id: string
  name: string
}) {
  const { data, error } = await supabase
    .from("event_categories")
    .update({ name })
    .eq("id", id)
    .select("id")
  if (error) throw error
  if (data.length === 0)
    throw new PermissionDeniedError("This category couldn't be updated.")
}

export async function deleteCategory(id: string) {
  const { data, error } = await supabase
    .from("event_categories")
    .delete()
    .eq("id", id)
    .select("id")
  if (error) throw error
  if (data.length === 0)
    throw new PermissionDeniedError("This category couldn't be deleted.")
}
