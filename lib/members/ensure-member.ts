import type { SupabaseClient } from "@supabase/supabase-js"

import type { Member } from "@/lib/members/types"

export async function ensureMember(
  supabase: SupabaseClient
): Promise<Member | null> {
  const { data, error } = await supabase.rpc("ensure_member")

  if (error) {
    console.error("ensure_member failed:", error.message)
    return null
  }

  return data as Member
}
