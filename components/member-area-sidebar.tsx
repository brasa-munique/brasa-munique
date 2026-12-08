"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { CheckSquare, ScanLine, UserRound } from "lucide-react"

import { parseLang, type Lang } from "@/lib/lang"
import { cn } from "@/lib/utils"

const sidebarCopy = {
  en: {
    title: "Member area",
    yourAccount: "Your account",
    approveMembers: "Approve members",
    scanMembers: "Scan members",
  },
  pt: {
    title: "Área de membros",
    yourAccount: "Sua conta",
    approveMembers: "Aprovar membros",
    scanMembers: "Escanear membros",
  },
  de: {
    title: "Mitgliederbereich",
    yourAccount: "Dein Konto",
    approveMembers: "Mitglieder freigeben",
    scanMembers: "Mitglieder scannen",
  },
} as const

type MemberAreaSidebarProps = {
  isAdmin: boolean
  lang?: Lang
}

export function MemberAreaSidebar({ isAdmin, lang: langProp }: MemberAreaSidebarProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const lang = langProp ?? parseLang(searchParams.get("lang"))
  const copy = sidebarCopy[lang]

  function hrefFor(path: string) {
    return `${path}?lang=${lang}`
  }

  const items = [
    {
      href: "/members/account",
      label: copy.yourAccount,
      icon: UserRound,
      match: (path: string) => path === "/members/account" || path === "/members",
    },
    ...(isAdmin
      ? [
          {
            href: "/members/scan",
            label: copy.scanMembers,
            icon: ScanLine,
            match: (path: string) => path.startsWith("/members/scan"),
          },
          {
            href: "/members/approve",
            label: copy.approveMembers,
            icon: CheckSquare,
            match: (path: string) => path.startsWith("/members/approve"),
          },
        ]
      : []),
  ]

  return (
    <aside className="border-b border-border bg-card/40 md:w-56 md:shrink-0 md:border-r md:border-b-0 lg:w-64">
      <div className="px-4 py-5 md:px-5 md:py-8">
        <p className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {copy.title}
        </p>
        <nav aria-label={copy.title} className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
          {items.map((item) => {
            const active = item.match(pathname.replace(/\/$/, "") || "/")
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={hrefFor(item.href)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                  active
                    ? "bg-brand-green/10 text-brand-green"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
