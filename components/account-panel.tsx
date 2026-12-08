import { MemberQrButton } from "@/components/member-qr-button"
import { ProfileAvatar } from "@/components/profile-avatar"
import { ProfileFields } from "@/components/profile-fields"
import { ProofUploadForm } from "@/components/proof-upload-form"
import { Button } from "@/components/ui/button"
import type { Lang } from "@/lib/lang"
import { isApprovedMember, type Member } from "@/lib/members/types"
import { cn } from "@/lib/utils"

const accountCopy = {
  en: {
    memberId: "Member ID",
    memberSince: "Member since",
    points: "Points",
    pointsHint:
      "Earn 1 point each time you attend an event. The more points you have, the more exclusive offers you get.",
    roleMember: "Member",
    roleAdmin: "Admin",
    statusPending: "Pending review",
    statusRejected: "Rejected",
    statusApproved: "Approved",
    pendingTitle: "Application under review",
    pendingBody:
      "An admin will review your proof of study. You will become a member once approved.",
    rejectedTitle: "Application not approved",
    rejectedBody:
      "Your application was not approved. You can update your details and upload a new proof of study to reapply.",
    missingProofTitle: "Upload proof of study",
    missingProofHint:
      "PDF or image (max 5 MB) showing enrollment at a university or technical program.",
    submitProof: "Submit proof",
    uploadingProof: "Uploading…",
    proofRequired: "Please upload your proof of study.",
    proofInvalidType: "Use a PDF, JPG, PNG, or WebP file.",
    proofTooLarge: "File must be 5 MB or smaller.",
    proofFailed: "Could not upload proof. Try again.",
    changePhoto: "Change photo",
    uploading: "Uploading…",
    invalidType: "Use a JPG, PNG, WebP, or GIF image.",
    tooLarge: "Image must be 2 MB or smaller.",
    uploadFailed: "Could not upload photo. Try again.",
    email: "Email",
    password: "Change password",
    passwordPlaceholder: "Enter a new password",
    university: "University",
    universityPlaceholder: "Select university",
    major: "Major",
    majorPlaceholder: "Select major",
    whatsapp: "WhatsApp",
    whatsappPlaceholder: "+49 151 23456789",
    whatsappInvalid: "Enter a valid WhatsApp number with country code.",
    titlePlaceholder: "Select title",
    titleSaveFailed: "Could not save title. Try again.",
    titleLabel: "Title",
    saveFailed: "Could not save changes. Try again.",
    saveChanges: "Save",
    saving: "Saving…",
    saved: "Changes saved.",
    passwordTooShort: "Password must be at least 6 characters.",
    passwordUpdated: "Password updated.",
    emailUpdated: "Check your inbox to confirm the new email.",
    cardTitle: "Member card",
    cardHint: "Show this QR code at events to confirm your membership.",
    openQr: "Show member QR code",
    signOut: "Sign out",
    empty: "—",
    memberMissing:
      "Your member profile is not ready yet. Ask an admin to run the members SQL migration in Supabase.",
  },
  pt: {
    memberId: "ID de membro",
    memberSince: "Membro desde",
    points: "Pontos",
    pointsHint:
      "Ganhe 1 ponto cada vez que você participar de um evento. Quanto mais pontos, mais ofertas exclusivas você recebe.",
    roleMember: "Membro",
    roleAdmin: "Admin",
    statusPending: "Em análise",
    statusRejected: "Recusado",
    statusApproved: "Aprovado",
    pendingTitle: "Candidatura em análise",
    pendingBody:
      "Um admin vai analisar o comprovante de matrícula. Você se torna membro após a aprovação.",
    rejectedTitle: "Candidatura não aprovada",
    rejectedBody:
      "Sua candidatura não foi aprovada. Você pode atualizar os dados e enviar um novo comprovante para tentar de novo.",
    missingProofTitle: "Enviar comprovante de matrícula",
    missingProofHint:
      "PDF ou imagem (máx. 5 MB) comprovando matrícula em universidade ou curso técnico.",
    submitProof: "Enviar comprovante",
    uploadingProof: "Enviando…",
    proofRequired: "Envie o comprovante de matrícula.",
    proofInvalidType: "Use um arquivo PDF, JPG, PNG ou WebP.",
    proofTooLarge: "O arquivo deve ter no máximo 5 MB.",
    proofFailed: "Não foi possível enviar o comprovante. Tente de novo.",
    changePhoto: "Alterar foto",
    uploading: "Enviando…",
    invalidType: "Use uma imagem JPG, PNG, WebP ou GIF.",
    tooLarge: "A imagem deve ter no máximo 2 MB.",
    uploadFailed: "Não foi possível enviar a foto. Tente de novo.",
    email: "E-mail",
    password: "Alterar senha",
    passwordPlaceholder: "Digite uma nova senha",
    university: "Universidade",
    universityPlaceholder: "Selecione a universidade",
    major: "Curso",
    majorPlaceholder: "Selecione o curso",
    whatsapp: "WhatsApp",
    whatsappPlaceholder: "+49 151 23456789",
    whatsappInvalid: "Informe um número de WhatsApp válido com DDI.",
    titlePlaceholder: "Selecione o cargo",
    titleSaveFailed: "Não foi possível salvar o cargo. Tente de novo.",
    titleLabel: "Cargo",
    saveFailed: "Não foi possível salvar. Tente de novo.",
    saveChanges: "Salvar",
    saving: "Salvando…",
    saved: "Alterações salvas.",
    passwordTooShort: "A senha deve ter pelo menos 6 caracteres.",
    passwordUpdated: "Senha atualizada.",
    emailUpdated: "Verifique seu e-mail para confirmar o novo endereço.",
    cardTitle: "Cartão de membro",
    cardHint: "Mostre este QR code nos eventos para confirmar sua associação.",
    openQr: "Mostrar QR code de membro",
    signOut: "Sair",
    empty: "—",
    memberMissing:
      "Seu perfil de membro ainda não está pronto. Peça a um admin para rodar a migration SQL de members no Supabase.",
  },
  de: {
    memberId: "Mitglieds-ID",
    memberSince: "Mitglied seit",
    points: "Punkte",
    pointsHint:
      "Du erhältst 1 Punkt, wenn du an einem Event teilnimmst. Je mehr Punkte du hast, desto mehr exklusive Angebote bekommst du.",
    roleMember: "Mitglied",
    roleAdmin: "Admin",
    statusPending: "In Prüfung",
    statusRejected: "Abgelehnt",
    statusApproved: "Freigegeben",
    pendingTitle: "Antrag in Prüfung",
    pendingBody:
      "Ein Admin prüft deinen Studiennachweis. Du wirst Mitglied nach der Freigabe.",
    rejectedTitle: "Antrag nicht freigegeben",
    rejectedBody:
      "Dein Antrag wurde nicht freigegeben. Du kannst deine Angaben aktualisieren und einen neuen Nachweis hochladen.",
    missingProofTitle: "Studiennachweis hochladen",
    missingProofHint:
      "PDF oder Bild (max. 5 MB) als Nachweis der Immatrikulation an einer Hochschule oder einem technischen Programm.",
    submitProof: "Nachweis absenden",
    uploadingProof: "Wird hochgeladen…",
    proofRequired: "Bitte lade deinen Studiennachweis hoch.",
    proofInvalidType: "Bitte PDF, JPG, PNG oder WebP verwenden.",
    proofTooLarge: "Die Datei darf höchstens 5 MB groß sein.",
    proofFailed: "Nachweis konnte nicht hochgeladen werden. Bitte erneut versuchen.",
    changePhoto: "Foto ändern",
    uploading: "Wird hochgeladen…",
    invalidType: "Bitte JPG, PNG, WebP oder GIF verwenden.",
    tooLarge: "Das Bild darf höchstens 2 MB groß sein.",
    uploadFailed: "Foto konnte nicht hochgeladen werden. Bitte erneut versuchen.",
    email: "E-Mail",
    password: "Passwort ändern",
    passwordPlaceholder: "Neues Passwort eingeben",
    university: "Universität",
    universityPlaceholder: "Universität auswählen",
    major: "Studiengang",
    majorPlaceholder: "Studiengang auswählen",
    whatsapp: "WhatsApp",
    whatsappPlaceholder: "+49 151 23456789",
    whatsappInvalid: "Bitte eine gültige WhatsApp-Nummer mit Ländervorwahl eingeben.",
    titlePlaceholder: "Titel auswählen",
    titleSaveFailed: "Titel konnte nicht gespeichert werden. Bitte erneut versuchen.",
    titleLabel: "Titel",
    saveFailed: "Änderungen konnten nicht gespeichert werden.",
    saveChanges: "Speichern",
    saving: "Wird gespeichert…",
    saved: "Änderungen gespeichert.",
    passwordTooShort: "Passwort muss mindestens 6 Zeichen haben.",
    passwordUpdated: "Passwort aktualisiert.",
    emailUpdated: "Bitte bestätige die neue E-Mail in deinem Posteingang.",
    cardTitle: "Mitgliedsausweis",
    cardHint: "Zeige diesen QR-Code bei Events, um deine Mitgliedschaft zu bestätigen.",
    openQr: "Mitglieder-QR-Code anzeigen",
    signOut: "Abmelden",
    empty: "—",
    memberMissing:
      "Dein Mitgliederprofil ist noch nicht bereit. Bitte einen Admin, die Members-SQL-Migration in Supabase auszuführen.",
  },
} as const

function formatMemberSince(isoDate: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(isoDate))
}

function getInitials(name: string | null) {
  if (!name?.trim()) {
    return null
  }

  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }

  return `${parts[0][0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase()
}

type AccountPanelProps = {
  lang: Lang
  member: Member | null
  qrDataUrl: string | null
}

export function AccountPanel({ lang, member, qrDataUrl }: AccountPanelProps) {
  const copy = accountCopy[lang]
  const initials = member ? getInitials(member.full_name) : null
  const approved = member ? isApprovedMember(member) : false
  const needsProof = Boolean(member && !member.proof_of_study_url && member.status !== "approved")

  const statusLabel =
    member?.status === "approved"
      ? copy.statusApproved
      : member?.status === "rejected"
        ? copy.statusRejected
        : copy.statusPending

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-10 sm:py-12">
      {!member ? (
        <p className="rounded-xl border border-border bg-card/60 p-5 text-sm text-muted-foreground">
          {copy.memberMissing}
        </p>
      ) : (
        <>
          {!approved ? (
            <section
              className={cn(
                "space-y-1 rounded-xl border p-5",
                member.status === "rejected"
                  ? "border-destructive/40 bg-destructive/5"
                  : "border-brand-yellow/50 bg-brand-yellow/10"
              )}
            >
              <h2 className="text-lg font-semibold text-foreground">
                {member.status === "rejected" ? copy.rejectedTitle : copy.pendingTitle}
              </h2>
              <p className="text-sm text-muted-foreground">
                {member.status === "rejected" ? copy.rejectedBody : copy.pendingBody}
              </p>
            </section>
          ) : null}

          {needsProof || member.status === "rejected" ? (
            <ProofUploadForm
              userId={member.user_id}
              university={member.university ?? ""}
              major={member.major ?? ""}
              copy={{
                title: copy.missingProofTitle,
                hint: copy.missingProofHint,
                submit: copy.submitProof,
                uploading: copy.uploadingProof,
                required: copy.proofRequired,
                invalidType: copy.proofInvalidType,
                tooLarge: copy.proofTooLarge,
                failed: copy.proofFailed,
              }}
            />
          ) : null}

          <section className="overflow-hidden rounded-2xl border border-border bg-card/80 p-5 sm:p-6">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <ProfileAvatar
                  userId={member.user_id}
                  avatarUrl={member.avatar_url}
                  initials={initials}
                  labels={{
                    changePhoto: copy.changePhoto,
                    uploading: copy.uploading,
                    invalidType: copy.invalidType,
                    tooLarge: copy.tooLarge,
                    uploadFailed: copy.uploadFailed,
                  }}
                />

                <div className="min-w-0 flex-1 space-y-2">
                  <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                    {member.full_name?.trim() || copy.empty}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {approved ? (
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide uppercase",
                          member.role === "admin"
                            ? "bg-brand-yellow/20 text-brand-green ring-1 ring-brand-yellow/50"
                            : "bg-brand-green/10 text-brand-green ring-1 ring-brand-green/25"
                        )}
                      >
                        {member.role === "admin" ? copy.roleAdmin : copy.roleMember}
                      </span>
                    ) : (
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide uppercase",
                          member.status === "rejected"
                            ? "bg-destructive/10 text-destructive ring-1 ring-destructive/30"
                            : "bg-brand-yellow/20 text-brand-green ring-1 ring-brand-yellow/50"
                        )}
                      >
                        {statusLabel}
                      </span>
                    )}
                  </div>
                </div>

                {approved && qrDataUrl ? (
                  <MemberQrButton
                    qrDataUrl={qrDataUrl}
                    memberCode={member.member_code}
                    title={copy.cardTitle}
                    hint={copy.cardHint}
                    openLabel={copy.openQr}
                  />
                ) : null}
              </div>

              <ProfileFields
                member={member}
                lang={lang}
                showTitle={member.role === "admin"}
                showMembershipMeta={approved}
                memberSinceLabel={formatMemberSince(member.created_at)}
                copy={{
                  email: copy.email,
                  password: copy.password,
                  passwordPlaceholder: copy.passwordPlaceholder,
                  university: copy.university,
                  universityPlaceholder: copy.universityPlaceholder,
                  major: copy.major,
                  majorPlaceholder: copy.majorPlaceholder,
                  whatsapp: copy.whatsapp,
                  whatsappPlaceholder: copy.whatsappPlaceholder,
                  whatsappInvalid: copy.whatsappInvalid,
                  titleLabel: copy.titleLabel,
                  titlePlaceholder: copy.titlePlaceholder,
                  memberId: copy.memberId,
                  memberSince: copy.memberSince,
                  points: copy.points,
                  pointsHint: copy.pointsHint,
                  saveChanges: copy.saveChanges,
                  saving: copy.saving,
                  saveFailed: copy.saveFailed,
                  saved: copy.saved,
                  passwordTooShort: copy.passwordTooShort,
                  passwordUpdated: copy.passwordUpdated,
                  emailUpdated: copy.emailUpdated,
                }}
              />
            </div>
          </section>
        </>
      )}

      <form action="/auth/signout" method="post">
        <Button type="submit" variant="outline" size="lg">
          {copy.signOut}
        </Button>
      </form>
    </div>
  )
}
