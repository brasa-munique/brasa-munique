# Member cards & membership approval

## 1. Create the members table

1. Open your Supabase project → **SQL Editor**
2. Paste and run migrations in order:
   - `supabase/migrations/001_members.sql`
   - `supabase/migrations/002_member_avatars.sql`
   - `supabase/migrations/003_member_title.sql`
   - `supabase/migrations/004_members_grants.sql`
   - `supabase/migrations/005_member_university_major.sql`
   - `supabase/migrations/006_membership_approval.sql`
   - `supabase/migrations/009_member_points.sql` (points + event check-in)
   - `supabase/migrations/010_member_whatsapp.sql` (WhatsApp number)
3. Confirm under **Table Editor** that `members` exists

New signups start as **pending**. They become members only after an admin sets `status = 'approved'`.

## 2. QR signing secret

In `.env.local` (and Vercel):

```bash
MEMBER_QR_SECRET=a-long-random-string
```

Generate one with:

```bash
openssl rand -base64 32
```

Each QR encodes a signed payload (`BRASA:v1:MEMBER_CODE:signature`), not a bare ID. The member card / QR is shown on `/members/account` only after approval.

## 3. Member area

Logged-in users open **Member area** (`/members`) with a sidebar:

- **Your account** → `/members/account`
- **Scan members** → `/members/scan` (admins only) — awards +1 point per successful QR scan
- **Approve members** → `/members/approve` (admins only)

## 4. Points & event check-in

Approved members have a `points` counter (shown on their account).

1. At an event, an admin opens `/members/scan`
2. Scan the member’s QR with the camera, or paste `BRASA:v1:…` / `BM-XXXXXXXX`
3. A successful check-in adds **+1 point** and writes a row to `member_checkins`
4. Re-scanning the same member within **60 seconds** is ignored (accidental double-tap)

Only admins can award points (via the `check_in_member` RPC). Members cannot edit their own score.

## 5. Signup → approval flow

1. Applicant signs up at `/signup` with name, email, password, WhatsApp, university, major, and a **proof of study** file (PDF/JPG/PNG/WebP, max 5 MB)
2. Proof is stored in the private `proofs` storage bucket
3. Row stays `status = 'pending'` until an admin reviews it at `/members/approve`
4. Admin can view the proof (signed URL), then **Approve** or **Reject**
5. Approved users see Member ID, points, and QR on `/members/account`

If signup fails with a database / 500 error from Auth, run in order:

- `supabase/migrations/007_fix_signup_trigger.sql`
- `supabase/migrations/008_fix_gen_random_bytes.sql`

(`008` fixes `gen_random_bytes` / `ensure_member` on Supabase’s `extensions` schema.)

Promote an admin (after they are approved, or force both):

```sql
update public.members
set role = 'admin', status = 'approved'
where email = 'you@example.com';
```

## 6. Local check

1. Run the SQL migrations (especially `006` and `009`)
2. `npm run dev` → apply at `/signup` → open `/members/account` (pending, no QR)
3. As an admin, open `/members/approve`, view proof, approve
4. Approved user refreshes `/members/account` and sees the member card
5. Admin opens `/members/scan`, scans that QR → points increase by 1
