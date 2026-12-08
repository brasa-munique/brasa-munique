import { redirect } from "next/navigation"

import { AccountPanel } from "@/components/account-panel"
import { parseLang } from "@/lib/lang"
import { ensureMember } from "@/lib/members/ensure-member"
import { createMemberQrDataUrl } from "@/lib/members/qr-image"
import { isApprovedMember } from "@/lib/members/types"
import { createClient } from "@/lib/supabase/server"

type AccountPageProps = {
  searchParams: Promise<{ lang?: string }>
}

export default async function MembersAccountPage({ searchParams }: AccountPageProps) {
  const params = await searchParams
  const lang = parseLang(params.lang ?? null)

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/login?next=/members/account&lang=${lang}`)
  }

  const member = await ensureMember(supabase)
  const qrDataUrl =
    member && isApprovedMember(member)
      ? await createMemberQrDataUrl(member.member_code)
      : null

  return <AccountPanel lang={lang} member={member} qrDataUrl={qrDataUrl} />
}
