import { redirect } from "next/navigation"

import { parseLang } from "@/lib/lang"

type MembersIndexProps = {
  searchParams: Promise<{ lang?: string }>
}

export default async function MembersIndexPage({ searchParams }: MembersIndexProps) {
  const params = await searchParams
  const lang = parseLang(params.lang ?? null)
  redirect(`/members/account?lang=${lang}`)
}
