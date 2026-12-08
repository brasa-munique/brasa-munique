import { Suspense } from "react"

import { AuthForm } from "@/components/auth-form"

export default function LoginPage() {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <Suspense fallback={null}>
        <AuthForm mode="login" />
      </Suspense>
    </div>
  )
}
