"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Info } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getBoardTitleOptions, getLocalizedBoardTitle } from "@/lib/board-members"
import type { Lang } from "@/lib/lang"
import { createClient } from "@/lib/supabase/client"
import { validateWhatsapp } from "@/lib/members/application"
import type { Member } from "@/lib/members/types"
import { majorOptions, universityOptions } from "@/lib/profile-options"
import { cn } from "@/lib/utils"

type ProfileFieldsCopy = {
  email: string
  password: string
  passwordPlaceholder: string
  university: string
  universityPlaceholder: string
  major: string
  majorPlaceholder: string
  whatsapp: string
  whatsappPlaceholder: string
  whatsappInvalid: string
  titleLabel: string
  titlePlaceholder: string
  memberId: string
  memberSince: string
  points: string
  pointsHint: string
  saveChanges: string
  saving: string
  saveFailed: string
  saved: string
  passwordTooShort: string
  passwordUpdated: string
  emailUpdated: string
}

type ProfileFieldsProps = {
  member: Member
  copy: ProfileFieldsCopy
  memberSinceLabel: string
  showTitle: boolean
  showMembershipMeta: boolean
  lang: Lang
}

const fieldInputClassName = cn(
  "mt-1 flex h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground",
  "outline-none transition-colors placeholder:text-muted-foreground",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
  "disabled:opacity-60"
)

export function ProfileFields({
  member,
  copy,
  memberSinceLabel,
  showTitle,
  showMembershipMeta,
  lang,
}: ProfileFieldsProps) {
  const router = useRouter()
  const titleOptions = React.useMemo(() => getBoardTitleOptions(), [])

  const [email, setEmail] = React.useState(member.email ?? "")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [university, setUniversity] = React.useState(member.university ?? "")
  const [major, setMajor] = React.useState(member.major ?? "")
  const [whatsapp, setWhatsapp] = React.useState(member.whatsapp ?? "")
  const [title, setTitle] = React.useState(member.title ?? "")
  const [message, setMessage] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  const [baseline, setBaseline] = React.useState({
    email: member.email ?? "",
    university: member.university ?? "",
    major: member.major ?? "",
    whatsapp: member.whatsapp ?? "",
    title: member.title ?? "",
  })

  React.useEffect(() => {
    setEmail(member.email ?? "")
    setUniversity(member.university ?? "")
    setMajor(member.major ?? "")
    setWhatsapp(member.whatsapp ?? "")
    setTitle(member.title ?? "")
    setPassword("")
    setShowPassword(false)
    setBaseline({
      email: member.email ?? "",
      university: member.university ?? "",
      major: member.major ?? "",
      whatsapp: member.whatsapp ?? "",
      title: member.title ?? "",
    })
  }, [member.email, member.university, member.major, member.whatsapp, member.title])

  const isDirty = React.useMemo(() => {
    const emailChanged = email.trim() !== baseline.email
    const universityChanged = university.trim() !== baseline.university
    const majorChanged = major.trim() !== baseline.major
    const whatsappChanged = whatsapp.trim() !== baseline.whatsapp
    const titleChanged = showTitle && title.trim() !== baseline.title
    const passwordChanged = Boolean(password)
    return (
      emailChanged ||
      universityChanged ||
      majorChanged ||
      whatsappChanged ||
      titleChanged ||
      passwordChanged
    )
  }, [email, university, major, whatsapp, title, password, showTitle, baseline])

  async function saveMemberFields(patch: {
    university?: string | null
    major?: string | null
    whatsapp?: string | null
    title?: string | null
    email?: string | null
  }) {
    const supabase = createClient()
    const { error: updateError } = await supabase
      .from("members")
      .update(patch)
      .eq("user_id", member.user_id)

    if (updateError) {
      throw updateError
    }
  }

  async function handleSave() {
    const nextEmail = email.trim()
    const nextUniversity = university.trim()
    const nextMajor = major.trim()
    const nextWhatsapp = whatsapp.trim()
    const nextTitle = title.trim()
    const nextPassword = password
    const emailChanged = Boolean(nextEmail && nextEmail !== baseline.email)
    const universityChanged = nextUniversity !== baseline.university
    const majorChanged = nextMajor !== baseline.major
    const whatsappChanged = nextWhatsapp !== baseline.whatsapp
    const titleChanged = showTitle && nextTitle !== baseline.title
    const passwordChanged = Boolean(nextPassword)

    if (
      !emailChanged &&
      !universityChanged &&
      !majorChanged &&
      !whatsappChanged &&
      !titleChanged &&
      !passwordChanged
    ) {
      return
    }

    if (whatsappChanged && validateWhatsapp(nextWhatsapp) !== null) {
      setError(copy.whatsappInvalid)
      return
    }

    setSaving(true)
    setError(null)
    setMessage(null)

    const supabase = createClient()
    const statusMessages: string[] = []
    const nextBaseline = { ...baseline }

    try {
      if (passwordChanged) {
        if (nextPassword.length < 6) {
          setError(copy.passwordTooShort)
          setSaving(false)
          return
        }

        const { error: passwordError } = await supabase.auth.updateUser({
          password: nextPassword,
        })

        if (passwordError) {
          throw passwordError
        }

        setPassword("")
        setShowPassword(false)
        statusMessages.push(copy.passwordUpdated)
      }

      if (emailChanged) {
        const { error: emailError } = await supabase.auth.updateUser({
          email: nextEmail,
        })

        if (emailError) {
          throw emailError
        }

        await saveMemberFields({ email: nextEmail })
        nextBaseline.email = nextEmail
        statusMessages.push(copy.emailUpdated)
      }

      const memberPatch: {
        university?: string | null
        major?: string | null
        whatsapp?: string | null
        title?: string | null
      } = {}

      if (universityChanged) {
        memberPatch.university = nextUniversity || null
      }
      if (majorChanged) {
        memberPatch.major = nextMajor || null
      }
      if (whatsappChanged) {
        memberPatch.whatsapp = nextWhatsapp || null
      }
      if (titleChanged) {
        memberPatch.title = nextTitle || null
      }

      if (Object.keys(memberPatch).length > 0) {
        await saveMemberFields(memberPatch)
        if (memberPatch.university !== undefined) {
          nextBaseline.university = nextUniversity
        }
        if (memberPatch.major !== undefined) {
          nextBaseline.major = nextMajor
        }
        if (memberPatch.whatsapp !== undefined) {
          nextBaseline.whatsapp = nextWhatsapp
        }
        if (memberPatch.title !== undefined) {
          nextBaseline.title = nextTitle
        }
      }

      setBaseline(nextBaseline)
      setMessage(statusMessages[0] ?? copy.saved)
      router.refresh()
    } catch (err) {
      const text = err instanceof Error ? err.message : copy.saveFailed
      setError(text || copy.saveFailed)
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-muted-foreground">{copy.email}</span>
          <input
            type="email"
            autoComplete="email"
            value={email}
            disabled={saving}
            onChange={(event) => setEmail(event.target.value)}
            className={fieldInputClassName}
          />
        </label>

        <label className="block text-sm">
          <span className="text-muted-foreground">{copy.password}</span>
          <div className="relative mt-1">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              disabled={saving}
              placeholder={copy.passwordPlaceholder}
              onChange={(event) => setPassword(event.target.value)}
              className={cn(fieldInputClassName, "mt-0 pr-10")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-muted-foreground">{copy.university}</span>
          <select
            value={university}
            disabled={saving}
            onChange={(event) => setUniversity(event.target.value)}
            className={fieldInputClassName}
          >
            <option value="">{copy.universityPlaceholder}</option>
            {universityOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option[lang]}
              </option>
            ))}
            {university && !universityOptions.some((option) => option.id === university) ? (
              <option value={university}>{university}</option>
            ) : null}
          </select>
        </label>

        <label className="block text-sm">
          <span className="text-muted-foreground">{copy.major}</span>
          <select
            value={major}
            disabled={saving}
            onChange={(event) => setMajor(event.target.value)}
            className={fieldInputClassName}
          >
            <option value="">{copy.majorPlaceholder}</option>
            {majorOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option[lang]}
              </option>
            ))}
            {major && !majorOptions.some((option) => option.id === major) ? (
              <option value={major}>{major}</option>
            ) : null}
          </select>
        </label>
      </div>

      <label className="block text-sm">
        <span className="text-muted-foreground">{copy.whatsapp}</span>
        <input
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          value={whatsapp}
          disabled={saving}
          placeholder={copy.whatsappPlaceholder}
          onChange={(event) => setWhatsapp(event.target.value)}
          className={fieldInputClassName}
        />
      </label>

      {showTitle ? (
        <label className="block text-sm">
          <span className="text-muted-foreground">{copy.titleLabel}</span>
          <select
            value={title}
            disabled={saving}
            onChange={(event) => setTitle(event.target.value)}
            className={fieldInputClassName}
          >
            <option value="">{copy.titlePlaceholder}</option>
            {titleOptions.map((option) => (
              <option key={option} value={option}>
                {getLocalizedBoardTitle(option, lang)}
              </option>
            ))}
            {title && !titleOptions.includes(title) ? (
              <option value={title}>{title}</option>
            ) : null}
          </select>
        </label>
      ) : null}

      {showMembershipMeta ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="text-sm">
            <span className="text-muted-foreground">{copy.memberId}</span>
            <p className="mt-1 font-mono text-sm font-semibold tracking-wide text-brand-green">
              {member.member_code}
            </p>
          </div>
          <div className="text-sm">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              {copy.points}
              <span className="group relative inline-flex">
                <button
                  type="button"
                  className="inline-flex size-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={copy.pointsHint}
                >
                  <Info className="size-3.5" aria-hidden="true" />
                </button>
                <span
                  role="tooltip"
                  className={cn(
                    "pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2",
                    "rounded-lg border border-border bg-popover px-3 py-2 text-xs leading-relaxed text-popover-foreground shadow-md",
                    "opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                  )}
                >
                  {copy.pointsHint}
                </span>
              </span>
            </span>
            <p className="mt-1 text-sm font-semibold text-foreground">{member.points ?? 0}</p>
          </div>
          <div className="text-sm">
            <span className="text-muted-foreground">{copy.memberSince}</span>
            <p className="mt-1 text-sm font-medium text-foreground">{memberSinceLabel}</p>
          </div>
        </div>
      ) : null}

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="text-sm text-brand-green" role="status">
          {message}
        </p>
      ) : null}

      <div className="flex justify-end pt-2">
        <Button
          type="button"
          size="lg"
          disabled={saving || !isDirty}
          onClick={() => void handleSave()}
        >
          {saving ? copy.saving : copy.saveChanges}
        </Button>
      </div>
    </div>
  )
}
