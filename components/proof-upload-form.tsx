"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import {
  completeMemberApplication,
  uploadProofOfStudy,
  validateProofFile,
} from "@/lib/members/application"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

type ProofUploadCopy = {
  title: string
  hint: string
  submit: string
  uploading: string
  required: string
  invalidType: string
  tooLarge: string
  failed: string
}

type ProofUploadFormProps = {
  userId: string
  university: string
  major: string
  copy: ProofUploadCopy
}

export function ProofUploadForm({ userId, university, major, copy }: ProofUploadFormProps) {
  const router = useRouter()
  const [file, setFile] = React.useState<File | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)

    if (!university.trim() || !major.trim()) {
      setError(copy.failed)
      return
    }

    if (!file) {
      setError(copy.required)
      return
    }

    const validation = validateProofFile(file)
    if (validation === "invalid_type") {
      setError(copy.invalidType)
      return
    }
    if (validation === "too_large") {
      setError(copy.tooLarge)
      return
    }

    setLoading(true)
    const supabase = createClient()

    try {
      const proofPath = await uploadProofOfStudy(supabase, userId, file)
      await completeMemberApplication(supabase, userId, {
        university,
        major,
        proofPath,
      })
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.failed)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-3 rounded-xl border border-border bg-card/60 p-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-foreground">{copy.title}</h2>
        <p className="text-sm text-muted-foreground">{copy.hint}</p>
      </div>
      <input
        type="file"
        required
        accept="application/pdf,image/jpeg,image/png,image/webp"
        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        className={cn(
          "flex h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm",
          "file:mr-3 file:rounded-md file:border-0 file:bg-brand-green/10 file:px-2 file:py-1 file:text-sm file:font-medium file:text-brand-green"
        )}
      />
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={loading}>
        {loading ? copy.uploading : copy.submit}
      </Button>
    </form>
  )
}
