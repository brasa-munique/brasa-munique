import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

import { getSupabaseEnvOrNull } from "@/lib/supabase/env"

export async function updateSession(request: NextRequest) {
  const env = getSupabaseEnvOrNull()
  if (!env) {
    return NextResponse.next({ request })
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({
          request,
        })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
      },
    },
  })

  // Refresh the session — do not remove. Prefer getUser() over getSession().
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname
  const isProtectedRoute =
    pathname.startsWith("/members") ||
    pathname.startsWith("/account") ||
    pathname.startsWith("/admin")

  if (!user && isProtectedRoute) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = "/login"
    redirectUrl.searchParams.set("next", pathname)
    return NextResponse.redirect(redirectUrl)
  }

  if (user && (pathname.startsWith("/login") || pathname.startsWith("/signup"))) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = "/members/account"
    // Keep lang if present; drop auth-only params.
    const lang = redirectUrl.searchParams.get("lang")
    redirectUrl.search = ""
    if (lang) {
      redirectUrl.searchParams.set("lang", lang)
    }
    return NextResponse.redirect(redirectUrl)
  }

  return supabaseResponse
}
