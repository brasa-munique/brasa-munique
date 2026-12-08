import QRCode from "qrcode"

import { createMemberQrPayload } from "@/lib/members/qr"

export async function createMemberQrDataUrl(memberCode: string) {
  const payload = createMemberQrPayload(memberCode)
  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 280,
    color: {
      dark: "#075619",
      light: "#ffffff",
    },
  })
}
