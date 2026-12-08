"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { User as UserIcon } from "lucide-react"
import * as React from "react"
import type { User } from "@supabase/supabase-js"

import { parseLang } from "@/lib/lang"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

type AuthNavProps = {
  solidHeader: boolean
  labels: {
    becomeMember: string
    account: string
  }
  className?: string
  onNavigate?: () => void
  /** Quieter layout for mobile sheet (not the yellow CTA). */
  compact?: boolean
  /**
   * `cta` is the signup button. `profile` is the header account icon.
   * `menu` shows whichever of those fits the signed-in state.
   */
  variant?: "cta" | "profile" | "menu"
}

const memberCtaClassName = cn(
  "inline-flex h-11 items-center justify-center rounded-lg border border-brand-yellow bg-transparent px-5 text-base font-medium text-brand-yellow",
  "transition-all hover:-translate-y-0.5 hover:brightness-110"
)

export function AuthNav({
  solidHeader,
  labels,
  className,
  onNavigate,
  compact = false,
  variant = "menu",
}: AuthNavProps) {
  const searchParams = useSearchParams()
  const lang = parseLang(searchParams.get("lang"))
  const [user, setUser] = React.useState<User | null>(null)
  const [ready, setReady] = React.useState(false)
  const [configured, setConfigured] = React.useState(true)

  const withLang = React.useCallback((path: string) => `${path}?lang=${lang}`, [lang])

  React.useEffect(() => {
    let mounted = true
    let subscription: { unsubscribe: () => void } | undefined

    try {
      const supabase = createClient()

      void supabase.auth.getUser().then(({ data }) => {
        if (mounted) {
          setUser(data.user)
          setReady(true)
        }
      })

      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null)
        setReady(true)
      })
      subscription = data.subscription
    } catch {
      if (mounted) {
        setConfigured(false)
        setReady(true)
      }
    }

    return () => {
      mounted = false
      subscription?.unsubscribe()
    }
  }, [])

  if (!ready || !configured) {
    if (!configured || variant === "profile") {
      return null
    }
    return <div className={cn("h-11 w-36", className)} aria-hidden="true" />
  }

  if (user) {
    if (variant === "cta") {
      return null
    }

    return (
      <div className={cn("flex items-center", className)}>
        <Link
          href={withLang("/members/account")}
          onClick={onNavigate}
          aria-label={labels.account}
          title={labels.account}
          className={cn(
            "inline-flex size-9 items-center justify-center rounded-lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            compact
              ? "text-foreground hover:bg-muted"
              : solidHeader
                ? "text-[var(--background)] hover:bg-brand-blue-light/15"
                : "text-white hover:bg-white/10"
          )}
        >
          <UserIcon className="size-5" aria-hidden="true" />
        </Link>
      </div>
    )
  }

  if (variant === "profile") {
    return null
  }

  if (compact) {
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        <Link href={withLang("/signup")} className={memberCtaClassName} onClick={onNavigate}>
          {labels.becomeMember}
        </Link>
      </div>
    )
  }

  return (
    <div className={cn("flex items-center", className)}>
      <Link href={withLang("/signup")} className={memberCtaClassName} onClick={onNavigate}>
        {labels.becomeMember}
      </Link>
    </div>
  )
}
