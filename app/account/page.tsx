import { redirect } from "next/navigation"

import { parseLang } from "@/lib/lang"

type AccountRedirectProps = {
  searchParams: Promise<{ lang?: string }>
}

export default async function AccountRedirectPage({ searchParams }: AccountRedirectProps) {
  const params = await searchParams
  const lang = parseLang(params.lang ?? null)
  redirect(`/members/account?lang=${lang}`)
}
