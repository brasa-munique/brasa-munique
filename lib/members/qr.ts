import { createHmac, timingSafeEqual } from "crypto"

function getQrSecret() {
  const secret = process.env.MEMBER_QR_SECRET?.trim()
  if (secret) {
    return secret
  }

  // Local fallback — set MEMBER_QR_SECRET in production.
  return (
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    "brasa-munique-dev-qr-secret-change-me"
  )
}

export function createMemberQrPayload(memberCode: string) {
  const secret = getQrSecret()
  const signature = createHmac("sha256", secret)
    .update(memberCode)
    .digest("base64url")
    .slice(0, 24)

  return `BRASA:v1:${memberCode}:${signature}`
}

export function verifyMemberQrPayload(payload: string): string | null {
  const parts = payload.split(":")
  if (parts.length !== 4 || parts[0] !== "BRASA" || parts[1] !== "v1") {
    return null
  }

  const memberCode = parts[2]
  const signature = parts[3]
  if (!memberCode || !signature) {
    return null
  }

  const expected = createMemberQrPayload(memberCode)
  const expectedSignature = expected.split(":")[3]

  try {
    const a = Buffer.from(signature)
    const b = Buffer.from(expectedSignature)
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return null
    }
  } catch {
    return null
  }

  return memberCode
}
