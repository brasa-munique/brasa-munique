"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { parseLang } from "@/lib/lang"
import {
  completeMemberApplication,
  uploadProofOfStudy,
  validateProofFile,
  validateWhatsapp,
} from "@/lib/members/application"
import { ensureMember } from "@/lib/members/ensure-member"
import { majorOptions, universityOptions } from "@/lib/profile-options"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

type AuthMode = "login" | "signup"

type AuthFormProps = {
  mode: AuthMode
}

const authCopy = {
  en: {
    loginTitle: "Sign in",
    signupTitle: "Apply for membership",
    loginSubtitle: "Welcome back. Sign in with your email and password.",
    signupSubtitle:
      "Create an account and upload proof of study. An admin will review your application.",
    fullName: "Full name",
    fullNamePlaceholder: "Your name",
    email: "Email",
    emailPlaceholder: "you@example.com",
    password: "Password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    university: "University",
    universityPlaceholder: "Select university",
    major: "Major",
    majorPlaceholder: "Select major",
    whatsapp: "WhatsApp",
    whatsappPlaceholder: "+49 151 23456789",
    whatsappInvalid: "Enter a valid WhatsApp number with country code.",
    proof: "Proof of study",
    proofHint: "PDF or image (max 5 MB) showing enrollment at a university or technical program.",
    submitLogin: "Sign in",
    submitSignup: "Submit application",
    loading: "Please wait…",
    hasAccount: "Already have an account?",
    newHere: "New here?",
    goLogin: "Sign in",
    goSignup: "Apply for membership",
    confirmEmail:
      "Check your email to confirm your account, then sign in to finish uploading your proof of study if needed.",
    authFailed: "Authentication failed. Please try again.",
    proofRequired: "Please upload your proof of study.",
    proofInvalidType: "Use a PDF, JPG, PNG, or WebP file.",
    proofTooLarge: "File must be 5 MB or smaller.",
    fieldsIncomplete: "Please complete all fields before submitting.",
    databaseSetupFailed:
      "Account could not be created. Ask an admin to run migration 008_fix_gen_random_bytes.sql in Supabase.",
    applicationSubmitted: "Application submitted. Waiting for admin approval.",
  },
  pt: {
    loginTitle: "Entrar",
    signupTitle: "Candidatar-se a membro",
    loginSubtitle: "Bem-vindo de volta. Entre com seu e-mail e senha.",
    signupSubtitle:
      "Crie uma conta e envie o comprovante de matrícula. Um admin analisará seu pedido.",
    fullName: "Nome completo",
    fullNamePlaceholder: "Seu nome",
    email: "E-mail",
    emailPlaceholder: "voce@exemplo.com",
    password: "Senha",
    showPassword: "Mostrar senha",
    hidePassword: "Ocultar senha",
    university: "Universidade",
    universityPlaceholder: "Selecione a universidade",
    major: "Curso",
    majorPlaceholder: "Selecione o curso",
    whatsapp: "WhatsApp",
    whatsappPlaceholder: "+49 151 23456789",
    whatsappInvalid: "Informe um número de WhatsApp válido com DDI.",
    proof: "Comprovante de matrícula",
    proofHint: "PDF ou imagem (máx. 5 MB) comprovando matrícula em universidade ou curso técnico.",
    submitLogin: "Entrar",
    submitSignup: "Enviar candidatura",
    loading: "Aguarde…",
    hasAccount: "Já tem uma conta?",
    newHere: "Novo por aqui?",
    goLogin: "Entrar",
    goSignup: "Candidatar-se a membro",
    confirmEmail:
      "Verifique seu e-mail para confirmar a conta e entre para concluir o envio do comprovante, se necessário.",
    authFailed: "Falha na autenticação. Tente novamente.",
    proofRequired: "Envie o comprovante de matrícula.",
    proofInvalidType: "Use um arquivo PDF, JPG, PNG ou WebP.",
    proofTooLarge: "O arquivo deve ter no máximo 5 MB.",
    fieldsIncomplete: "Preencha todos os campos antes de enviar.",
    databaseSetupFailed:
      "Não foi possível criar a conta. Peça a um admin para rodar a migration 008_fix_gen_random_bytes.sql no Supabase.",
    applicationSubmitted: "Candidatura enviada. Aguardando aprovação do admin.",
  },
  de: {
    loginTitle: "Anmelden",
    signupTitle: "Mitgliedschaft beantragen",
    loginSubtitle: "Willkommen zurück. Melde dich mit E-Mail und Passwort an.",
    signupSubtitle:
      "Erstelle ein Konto und lade einen Studiennachweis hoch. Ein Admin prüft deinen Antrag.",
    fullName: "Vollständiger Name",
    fullNamePlaceholder: "Dein Name",
    email: "E-Mail",
    emailPlaceholder: "du@beispiel.com",
    password: "Passwort",
    showPassword: "Passwort anzeigen",
    hidePassword: "Passwort verbergen",
    university: "Universität",
    universityPlaceholder: "Universität auswählen",
    major: "Studiengang",
    majorPlaceholder: "Studiengang auswählen",
    whatsapp: "WhatsApp",
    whatsappPlaceholder: "+49 151 23456789",
    whatsappInvalid: "Bitte eine gültige WhatsApp-Nummer mit Ländervorwahl eingeben.",
    proof: "Studiennachweis",
    proofHint:
      "PDF oder Bild (max. 5 MB) als Nachweis der Immatrikulation an einer Hochschule oder einem technischen Programm.",
    submitLogin: "Anmelden",
    submitSignup: "Antrag absenden",
    loading: "Bitte warten…",
    hasAccount: "Du hast schon ein Konto?",
    newHere: "Neu hier?",
    goLogin: "Anmelden",
    goSignup: "Mitgliedschaft beantragen",
    confirmEmail:
      "Bitte bestätige dein Konto per E-Mail und melde dich an, um den Studiennachweis ggf. fertig hochzuladen.",
    authFailed: "Authentifizierung fehlgeschlagen. Bitte versuche es erneut.",
    proofRequired: "Bitte lade deinen Studiennachweis hoch.",
    proofInvalidType: "Bitte PDF, JPG, PNG oder WebP verwenden.",
    proofTooLarge: "Die Datei darf höchstens 5 MB groß sein.",
    fieldsIncomplete: "Bitte fülle alle Felder aus, bevor du absendest.",
    databaseSetupFailed:
      "Konto konnte nicht erstellt werden. Bitte einen Admin, die Migration 008_fix_gen_random_bytes.sql in Supabase auszuführen.",
    applicationSubmitted: "Antrag eingereicht. Warte auf Admin-Freigabe.",
  },
} as const

export function AuthForm({ mode }: AuthFormProps) {
  const searchParams = useSearchParams()
  const lang = parseLang(searchParams.get("lang"))
  const copy = authCopy[lang]
  const next = searchParams.get("next") ?? "/members/account"
  const callbackError = searchParams.get("error")

  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [fullName, setFullName] = React.useState("")
  const [university, setUniversity] = React.useState("")
  const [major, setMajor] = React.useState("")
  const [whatsapp, setWhatsapp] = React.useState("")
  const [proofFile, setProofFile] = React.useState<File | null>(null)
  const [showPassword, setShowPassword] = React.useState(false)
  const [error, setError] = React.useState<string | null>(
    callbackError === "auth_callback" ? copy.authFailed : null
  )
  const [message, setMessage] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  const isSignup = mode === "signup"

  const signupComplete = Boolean(
    fullName.trim() &&
      email.trim() &&
      password.length >= 6 &&
      university &&
      major &&
      validateWhatsapp(whatsapp) === null &&
      proofFile &&
      validateProofFile(proofFile) === null
  )

  const canSubmit = isSignup ? signupComplete : Boolean(email.trim() && password.length >= 6)

  React.useEffect(() => {
    if (callbackError === "auth_callback") {
      setError(copy.authFailed)
    }
  }, [callbackError, copy.authFailed])

  function withLang(path: string) {
    const params = new URLSearchParams()
    params.set("lang", lang)
    const nextParam = searchParams.get("next")
    if (nextParam) {
      params.set("next", nextParam)
    }
    return `${path}?${params.toString()}`
  }

  function redirectAfterAuth() {
    const target = new URL(next, window.location.origin)
    target.searchParams.set("lang", lang)
    // Full navigation so the server sees the new auth cookies.
    window.location.assign(`${target.pathname}${target.search}`)
  }

  async function handleEmailAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setMessage(null)

    if (!canSubmit) {
      if (isSignup) {
        if (
          !fullName.trim() ||
          !email.trim() ||
          password.length < 6 ||
          !university ||
          !major ||
          validateWhatsapp(whatsapp) === "required"
        ) {
          setError(copy.fieldsIncomplete)
          return
        }
        if (validateWhatsapp(whatsapp) === "invalid") {
          setError(copy.whatsappInvalid)
          return
        }
        if (!proofFile) {
          setError(copy.proofRequired)
          return
        }
        const proofError = validateProofFile(proofFile)
        if (proofError === "invalid_type") {
          setError(copy.proofInvalidType)
          return
        }
        if (proofError === "too_large") {
          setError(copy.proofTooLarge)
          return
        }
        setError(copy.fieldsIncomplete)
      }
      return
    }

    setLoading(true)

    const supabase = createClient()

    if (isSignup) {
      if (!proofFile) {
        setLoading(false)
        setError(copy.proofRequired)
        return
      }

      const proofError = validateProofFile(proofFile)
      if (proofError === "invalid_type") {
        setLoading(false)
        setError(copy.proofInvalidType)
        return
      }
      if (proofError === "too_large") {
        setLoading(false)
        setError(copy.proofTooLarge)
        return
      }

      if (validateWhatsapp(whatsapp) === "invalid") {
        setLoading(false)
        setError(copy.whatsappInvalid)
        return
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            university,
            major,
            whatsapp: whatsapp.trim(),
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}&lang=${lang}`,
        },
      })

      if (signUpError) {
        setLoading(false)
        const message = signUpError.message || copy.authFailed
        setError(
          /database error|saving new user/i.test(message)
            ? copy.databaseSetupFailed
            : message
        )
        return
      }

      if (data.session && data.user) {
        try {
          const member = await ensureMember(supabase)
          if (!member) {
            throw new Error(copy.databaseSetupFailed)
          }
          const proofPath = await uploadProofOfStudy(supabase, data.user.id, proofFile)
          await completeMemberApplication(supabase, data.user.id, {
            university,
            major,
            whatsapp: whatsapp.trim(),
            proofPath,
          })
          setLoading(false)
          redirectAfterAuth()
          return
        } catch (err) {
          setLoading(false)
          setError(err instanceof Error ? err.message : copy.authFailed)
          return
        }
      }

      setLoading(false)
      setMessage(copy.confirmEmail)
      return
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    setLoading(false)

    if (signInError) {
      setError(signInError.message)
      return
    }

    redirectAfterAuth()
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {isSignup ? copy.signupTitle : copy.loginTitle}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isSignup ? copy.signupSubtitle : copy.loginSubtitle}
        </p>
      </div>

      <form onSubmit={(event) => void handleEmailAuth(event)} className="space-y-4">
        {isSignup ? (
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-foreground">{copy.fullName}</span>
            <input
              type="text"
              name="fullName"
              required
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className={inputClassName}
              placeholder={copy.fullNamePlaceholder}
            />
          </label>
        ) : null}

        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-foreground">{copy.email}</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClassName}
            placeholder={copy.emailPlaceholder}
          />
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-foreground">{copy.password}</span>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              required
              minLength={6}
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={cn(inputClassName, "pr-10")}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label={showPassword ? copy.hidePassword : copy.showPassword}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </label>

        {isSignup ? (
          <>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">{copy.whatsapp}</span>
              <input
                type="tel"
                name="whatsapp"
                required
                autoComplete="tel"
                inputMode="tel"
                value={whatsapp}
                onChange={(event) => setWhatsapp(event.target.value)}
                className={inputClassName}
                placeholder={copy.whatsappPlaceholder}
              />
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">{copy.university}</span>
              <select
                required
                value={university}
                onChange={(event) => setUniversity(event.target.value)}
                className={inputClassName}
              >
                <option value="">{copy.universityPlaceholder}</option>
                {universityOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option[lang]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">{copy.major}</span>
              <select
                required
                value={major}
                onChange={(event) => setMajor(event.target.value)}
                className={inputClassName}
              >
                <option value="">{copy.majorPlaceholder}</option>
                {majorOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option[lang]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">{copy.proof}</span>
              <input
                type="file"
                required
                accept="application/pdf,image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  const nextFile = event.target.files?.[0] ?? null
                  setProofFile(nextFile)
                  if (!nextFile) {
                    return
                  }
                  const proofError = validateProofFile(nextFile)
                  if (proofError === "invalid_type") {
                    setError(copy.proofInvalidType)
                    return
                  }
                  if (proofError === "too_large") {
                    setError(copy.proofTooLarge)
                    return
                  }
                  setError(null)
                }}
                className={cn(
                  inputClassName,
                  "cursor-pointer file:mr-3 file:rounded-md file:border-0 file:bg-brand-green/10 file:px-2 file:py-1 file:text-sm file:font-medium file:text-brand-green"
                )}
              />
              <span className="block text-xs text-muted-foreground">{copy.proofHint}</span>
            </label>
          </>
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

        <Button type="submit" size="lg" className="w-full" disabled={loading || !canSubmit}>
          {loading ? copy.loading : isSignup ? copy.submitSignup : copy.submitLogin}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {isSignup ? (
          <>
            {copy.hasAccount}{" "}
            <Link href={withLang("/login")} className="font-medium text-brand-blue hover:underline">
              {copy.goLogin}
            </Link>
          </>
        ) : (
          <>
            {copy.newHere}{" "}
            <Link href={withLang("/signup")} className="font-medium text-brand-blue hover:underline">
              {copy.goSignup}
            </Link>
          </>
        )}
      </p>
    </div>
  )
}

const inputClassName = cn(
  "flex h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground",
  "outline-none transition-colors placeholder:text-muted-foreground",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
)
