import { Suspense } from "react"
import { redirect } from "next/navigation"

import { MemberAreaSidebar } from "@/components/member-area-sidebar"
import { ensureMember } from "@/lib/members/ensure-member"
import { createClient } from "@/lib/supabase/server"

export default async function MembersLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login?next=/members/account")
  }

  const member = await ensureMember(supabase)
  const isAdmin = Boolean(member && member.role === "admin" && member.status === "approved")

  return (
    <div className="flex min-h-[calc(100svh-3.5rem)] flex-col md:flex-row">
      <Suspense fallback={<div className="border-b border-border md:w-56 md:border-r md:border-b-0 lg:w-64" />}>
        <MemberAreaSidebar isAdmin={isAdmin} />
      </Suspense>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
