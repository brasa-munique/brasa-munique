"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { Globe } from "lucide-react"
import * as React from "react"

import { parseLang, type Lang } from "@/lib/lang"
import { cn } from "@/lib/utils"

const languages = [
  { code: "pt" as const, label: "PT" },
  { code: "en" as const, label: "EN" },
  { code: "de" as const, label: "DE" },
]

const languageLabel: Record<Lang, string> = {
  en: "Language",
  pt: "Idioma",
  de: "Sprache",
}

export function LanguageSwitcher({ className }: { className?: string }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentLang = parseLang(searchParams.get("lang"))
  const [open, setOpen] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) {
      return
    }

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
      }
    }

    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  function languageHref(lang: Lang) {
    const next = new URLSearchParams(searchParams.toString())
    next.set("lang", lang)
    const query = next.toString()
    return `${pathname || "/"}${query ? `?${query}` : ""}`
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        aria-label={languageLabel[currentLang]}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <Globe className="size-4" aria-hidden="true" />
      </button>

      {open ? (
        <ul
          role="listbox"
          aria-label={languageLabel[currentLang]}
          className="absolute bottom-full right-0 z-50 mb-2 min-w-[5.5rem] rounded-lg border border-border bg-background p-1 shadow-md"
        >
          {languages.map(({ code, label }) => (
            <li key={code} role="option" aria-selected={currentLang === code}>
              <Link
                href={languageHref(code)}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex w-full items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  currentLang === code
                    ? "bg-brand-green/10 font-semibold text-brand-green"
                    : "text-foreground hover:bg-muted"
                )}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
