import { redirect } from "next/navigation"

import { MemberScanPanel } from "@/components/member-scan-panel"
import { parseLang } from "@/lib/lang"
import { ensureMember } from "@/lib/members/ensure-member"
import { createClient } from "@/lib/supabase/server"

type ScanMembersPageProps = {
  searchParams: Promise<{ lang?: string }>
}

const copy = {
  en: {
    title: "Scan members",
    subtitle: "Scan a member QR code at events to award a presence point.",
    startCamera: "Start camera",
    stopCamera: "Stop camera",
    cameraUnsupported: "Camera QR scanning is not supported in this browser. Paste the code below.",
    cameraFailed: "Could not access the camera. Check permissions or paste the code below.",
    manualLabel: "Or paste / type a code",
    manualPlaceholder: "BRASA:v1:… or BM-XXXXXXXX",
    submit: "Check in",
    scanning: "Checking in…",
    success: "Checked in — +1 point",
    duplicate: "Already checked in just now",
    invalid: "Invalid QR code.",
    failed: "Check-in failed. Try again.",
    pointsLabel: "Points",
  },
  pt: {
    title: "Escanear membros",
    subtitle: "Escaneie o QR code do membro no evento para dar um ponto de presença.",
    startCamera: "Abrir câmera",
    stopCamera: "Parar câmera",
    cameraUnsupported:
      "Este navegador não suporta leitura de QR pela câmera. Cole o código abaixo.",
    cameraFailed: "Não foi possível acessar a câmera. Verifique as permissões ou cole o código.",
    manualLabel: "Ou cole / digite um código",
    manualPlaceholder: "BRASA:v1:… ou BM-XXXXXXXX",
    submit: "Registrar",
    scanning: "Registrando…",
    success: "Presença registrada — +1 ponto",
    duplicate: "Já registrado há pouco",
    invalid: "QR code inválido.",
    failed: "Falha ao registrar. Tente de novo.",
    pointsLabel: "Pontos",
  },
  de: {
    title: "Mitglieder scannen",
    subtitle: "Scanne den Mitglieder-QR-Code beim Event, um einen Anwesenheitspunkt zu vergeben.",
    startCamera: "Kamera starten",
    stopCamera: "Kamera stoppen",
    cameraUnsupported:
      "QR-Scan per Kamera wird in diesem Browser nicht unterstützt. Code unten einfügen.",
    cameraFailed:
      "Kamera konnte nicht geöffnet werden. Berechtigungen prüfen oder Code unten einfügen.",
    manualLabel: "Oder Code einfügen / eingeben",
    manualPlaceholder: "BRASA:v1:… oder BM-XXXXXXXX",
    submit: "Einchecken",
    scanning: "Wird eingecheckt…",
    success: "Eingecheckt — +1 Punkt",
    duplicate: "Gerade erst eingecheckt",
    invalid: "Ungültiger QR-Code.",
    failed: "Check-in fehlgeschlagen. Bitte erneut versuchen.",
    pointsLabel: "Punkte",
  },
} as const

export default async function ScanMembersPage({ searchParams }: ScanMembersPageProps) {
  const params = await searchParams
  const lang = parseLang(params.lang ?? null)
  const pageCopy = copy[lang]

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/login?next=/members/scan&lang=${lang}`)
  }

  const me = await ensureMember(supabase)
  if (!me || me.role !== "admin" || me.status !== "approved") {
    redirect(`/members/account?lang=${lang}`)
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-10 sm:py-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">{pageCopy.title}</h1>
        <p className="text-sm text-muted-foreground">{pageCopy.subtitle}</p>
      </div>

      <MemberScanPanel copy={pageCopy} />
    </div>
  )
}
