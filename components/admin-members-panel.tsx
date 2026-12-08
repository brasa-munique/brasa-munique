"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { getMajorLabel, getUniversityLabel } from "@/lib/profile-options"
import type { Lang } from "@/lib/lang"
import type { Member } from "@/lib/members/types"
import { createClient } from "@/lib/supabase/client"

type AdminMembersCopy = {
  title: string
  empty: string
  email: string
  university: string
  major: string
  whatsapp: string
  submitted: string
  viewProof: string
  approve: string
  reject: string
  approving: string
  rejecting: string
  failed: string
  pendingBadge: string
}

type AdminMembersPanelProps = {
  lang: Lang
  pendingMembers: Member[]
  copy: AdminMembersCopy
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso))
}

export function AdminMembersPanel({ lang, pendingMembers, copy }: AdminMembersPanelProps) {
  const router = useRouter()
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  async function openProof(path: string | null) {
    if (!path) {
      return
    }
    const supabase = createClient()
    const { data, error: signedError } = await supabase.storage
      .from("proofs")
      .createSignedUrl(path, 120)

    if (signedError || !data?.signedUrl) {
      setError(copy.failed)
      return
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer")
  }

  async function setStatus(memberId: string, status: "approved" | "rejected") {
    setBusyId(memberId)
    setError(null)
    const supabase = createClient()
    const { error: updateError } = await supabase
      .from("members")
      .update({ status })
      .eq("id", memberId)

    setBusyId(null)

    if (updateError) {
      setError(updateError.message || copy.failed)
      return
    }

    router.refresh()
  }

  if (pendingMembers.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-card/60 p-5 text-sm text-muted-foreground">
        {copy.empty}
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {pendingMembers.map((member) => (
        <article
          key={member.id}
          className="space-y-4 rounded-2xl border border-border bg-card/80 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <h2 className="text-lg font-semibold text-foreground">
                {member.full_name ?? member.email ?? "—"}
              </h2>
              <p className="text-sm text-muted-foreground">{member.email}</p>
            </div>
            <span className="inline-flex items-center rounded-full bg-brand-yellow/20 px-2.5 py-1 text-xs font-semibold tracking-wide text-brand-green uppercase ring-1 ring-brand-yellow/50">
              {copy.pendingBadge}
            </span>
          </div>

          <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-muted-foreground">{copy.university}</dt>
              <dd className="font-medium text-foreground">
                {member.university ? getUniversityLabel(member.university, lang) : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{copy.major}</dt>
              <dd className="font-medium text-foreground">
                {member.major ? getMajorLabel(member.major, lang) : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{copy.whatsapp}</dt>
              <dd className="font-medium text-foreground">{member.whatsapp ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{copy.submitted}</dt>
              <dd className="font-medium text-foreground">{formatDate(member.created_at)}</dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={!member.proof_of_study_url}
              onClick={() => void openProof(member.proof_of_study_url)}
            >
              {copy.viewProof}
            </Button>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="destructive"
                size="lg"
                disabled={busyId === member.id}
                onClick={() => void setStatus(member.id, "rejected")}
              >
                {busyId === member.id ? copy.rejecting : copy.reject}
              </Button>
              <Button
                type="button"
                size="lg"
                disabled={busyId === member.id}
                onClick={() => void setStatus(member.id, "approved")}
              >
                {busyId === member.id ? copy.approving : copy.approve}
              </Button>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
