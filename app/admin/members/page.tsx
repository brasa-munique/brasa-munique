import { redirect } from "next/navigation"

import { parseLang } from "@/lib/lang"

type AdminMembersRedirectProps = {
  searchParams: Promise<{ lang?: string }>
}

export default async function AdminMembersRedirectPage({ searchParams }: AdminMembersRedirectProps) {
  const params = await searchParams
  const lang = parseLang(params.lang ?? null)
  redirect(`/members/approve?lang=${lang}`)
}
