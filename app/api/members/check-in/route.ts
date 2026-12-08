import { NextResponse } from "next/server"

import { ensureMember } from "@/lib/members/ensure-member"
import { verifyMemberQrPayload } from "@/lib/members/qr"
import { createClient } from "@/lib/supabase/server"

type CheckInBody = {
  payload?: string
  memberCode?: string
}

function resolveMemberCode(body: CheckInBody): string | null {
  const rawPayload = body.payload?.trim()
  if (rawPayload) {
    const fromPayload = verifyMemberQrPayload(rawPayload)
    if (fromPayload) {
      return fromPayload
    }

    // Allow pasting a bare member code into the scanner field.
    if (/^BM-[A-Z0-9]{8}$/i.test(rawPayload)) {
      return rawPayload.toUpperCase()
    }

    return null
  }

  const code = body.memberCode?.trim()
  if (code && /^BM-[A-Z0-9]{8}$/i.test(code)) {
    return code.toUpperCase()
  }

  return null
}

export async function POST(request: Request) {
  let body: CheckInBody
  try {
    body = (await request.json()) as CheckInBody
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
  }

  const memberCode = resolveMemberCode(body)
  if (!memberCode) {
    return NextResponse.json({ error: "Invalid QR code." }, { status: 400 })
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 })
  }

  const me = await ensureMember(supabase)
  if (!me || me.role !== "admin" || me.status !== "approved") {
    return NextResponse.json({ error: "Only admins can check in members." }, { status: 403 })
  }

  const { data, error } = await supabase.rpc("check_in_member", {
    p_member_code: memberCode,
  })

  if (error) {
    const message = error.message || "Check-in failed."
    const status =
      message.includes("not found") || message.includes("not approved") ? 404 : 400
    return NextResponse.json({ error: message }, { status })
  }

  return NextResponse.json(data)
}
