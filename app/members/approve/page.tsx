import { redirect } from "next/navigation"

import { AdminMembersPanel } from "@/components/admin-members-panel"
import { parseLang } from "@/lib/lang"
import { ensureMember } from "@/lib/members/ensure-member"
import type { Member } from "@/lib/members/types"
import { createClient } from "@/lib/supabase/server"

type ApproveMembersPageProps = {
  searchParams: Promise<{ lang?: string }>
}

const copy = {
  en: {
    title: "Approve members",
    subtitle: "Review proof of study and approve or reject applicants.",
    empty: "No pending membership requests.",
    email: "Email",
    university: "University",
    major: "Major",
    whatsapp: "WhatsApp",
    submitted: "Submitted",
    viewProof: "View proof",
    approve: "Approve",
    reject: "Reject",
    approving: "Approving…",
    rejecting: "Rejecting…",
    failed: "Something went wrong. Try again.",
    pendingBadge: "Pending",
  },
  pt: {
    title: "Aprovar membros",
    subtitle: "Analise o comprovante e aprove ou recuse candidatos.",
    empty: "Nenhum pedido pendente.",
    email: "E-mail",
    university: "Universidade",
    major: "Curso",
    whatsapp: "WhatsApp",
    submitted: "Enviado em",
    viewProof: "Ver comprovante",
    approve: "Aprovar",
    reject: "Recusar",
    approving: "Aprovando…",
    rejecting: "Recusando…",
    failed: "Algo deu errado. Tente de novo.",
    pendingBadge: "Pendente",
  },
  de: {
    title: "Mitglieder freigeben",
    subtitle: "Prüfe den Studiennachweis und gib Anträge frei oder lehne sie ab.",
    empty: "Keine offenen Anträge.",
    email: "E-Mail",
    university: "Universität",
    major: "Studiengang",
    whatsapp: "WhatsApp",
    submitted: "Eingereicht",
    viewProof: "Nachweis ansehen",
    approve: "Freigeben",
    reject: "Ablehnen",
    approving: "Wird freigegeben…",
    rejecting: "Wird abgelehnt…",
    failed: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
    pendingBadge: "Ausstehend",
  },
} as const

export default async function ApproveMembersPage({ searchParams }: ApproveMembersPageProps) {
  const params = await searchParams
  const lang = parseLang(params.lang ?? null)
  const pageCopy = copy[lang]

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/login?next=/members/approve&lang=${lang}`)
  }

  const me = await ensureMember(supabase)
  if (!me || me.role !== "admin" || me.status !== "approved") {
    redirect(`/members/account?lang=${lang}`)
  }

  const { data } = await supabase
    .from("members")
    .select("*")
    .eq("status", "pending")
    .eq("role", "member")
    .order("created_at", { ascending: true })

  const pendingMembers = (data ?? []) as Member[]

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-10 sm:py-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">{pageCopy.title}</h1>
        <p className="text-sm text-muted-foreground">{pageCopy.subtitle}</p>
      </div>

      <AdminMembersPanel lang={lang} pendingMembers={pendingMembers} copy={pageCopy} />
    </div>
  )
}
