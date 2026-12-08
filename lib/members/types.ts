export type MemberStatus = "pending" | "approved" | "rejected"
export type MemberRole = "member" | "admin"

export type Member = {
  id: string
  user_id: string
  member_code: string
  full_name: string | null
  email: string | null
  avatar_url: string | null
  title: string | null
  university: string | null
  major: string | null
  whatsapp: string | null
  proof_of_study_url: string | null
  status: MemberStatus
  role: MemberRole
  points: number
  created_at: string
  updated_at: string
}

export function isApprovedMember(member: Pick<Member, "status" | "role">) {
  return member.status === "approved" || member.role === "admin"
}
