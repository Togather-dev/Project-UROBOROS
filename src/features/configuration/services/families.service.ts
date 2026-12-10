import type { FamilyDirectoryPage } from "@/features/configuration/types/configuration.types"
import { supabase } from "@/lib/supabase"

export const FAMILIES_PAGE_SIZE = 10

/**
 * Read-only directory of families. Needs `administration.view_families`. A
 * search returns every family with a matching member, whole. Pages are
 * 1-based here, unlike the other RPCs. Returns one JSON envelope, cast here.
 */
export async function getFamilies({
  page,
  search,
}: {
  page: number
  search?: string
}) {
  const term = search?.trim()
  const { data, error } = await supabase.rpc("get_family_members", {
    p_page: page,
    p_page_size: FAMILIES_PAGE_SIZE,
    ...(term ? { p_search: term } : {}),
  })
  if (error) throw error
  return data as unknown as FamilyDirectoryPage
}
