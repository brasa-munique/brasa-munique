import type { SupabaseClient } from "@supabase/supabase-js"

const PROOF_MAX_BYTES = 5 * 1024 * 1024
const PROOF_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
])

export function validateProofFile(file: File): string | null {
  if (!PROOF_TYPES.has(file.type)) {
    return "invalid_type"
  }
  if (file.size > PROOF_MAX_BYTES) {
    return "too_large"
  }
  return null
}

/** Returns null when valid; otherwise an error key. */
export function validateWhatsapp(value: string): "required" | "invalid" | null {
  const trimmed = value.trim()
  if (!trimmed) {
    return "required"
  }
  const digits = trimmed.replace(/\D/g, "")
  if (digits.length < 8 || digits.length > 15) {
    return "invalid"
  }
  return null
}

export async function uploadProofOfStudy(
  supabase: SupabaseClient,
  userId: string,
  file: File
) {
  const extension =
    file.type === "application/pdf"
      ? "pdf"
      : file.type === "image/png"
        ? "png"
        : file.type === "image/webp"
          ? "webp"
          : "jpg"

  const path = `${userId}/proof.${extension}`

  const { error: uploadError } = await supabase.storage.from("proofs").upload(path, file, {
    upsert: true,
    contentType: file.type,
    cacheControl: "3600",
  })

  if (uploadError) {
    throw uploadError
  }

  // Store the storage path (private bucket — use signed URLs to view).
  return path
}

export async function completeMemberApplication(
  supabase: SupabaseClient,
  userId: string,
  input: {
    university: string
    major: string
    whatsapp?: string
    proofPath: string
  }
) {
  const { data, error } = await supabase
    .from("members")
    .update({
      university: input.university,
      major: input.major,
      ...(input.whatsapp !== undefined ? { whatsapp: input.whatsapp } : {}),
      proof_of_study_url: input.proofPath,
      status: "pending",
    })
    .eq("user_id", userId)
    .select("*")
    .maybeSingle()

  if (error) {
    throw error
  }

  if (!data) {
    throw new Error("Member profile was not found. Try signing in again.")
  }

  return data
}
