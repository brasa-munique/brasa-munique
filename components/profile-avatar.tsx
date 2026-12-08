"use client"

import { Camera, User } from "lucide-react"
import * as React from "react"
import { useRouter } from "next/navigation"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

const MAX_BYTES = 2 * 1024 * 1024
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"])

type ProfileAvatarProps = {
  userId: string
  avatarUrl: string | null
  initials: string | null
  labels: {
    changePhoto: string
    uploading: string
    invalidType: string
    tooLarge: string
    uploadFailed: string
  }
}

export function ProfileAvatar({ userId, avatarUrl, initials, labels }: ProfileAvatarProps) {
  const router = useRouter()
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(avatarUrl)
  const [uploading, setUploading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    setPreviewUrl(avatarUrl)
  }, [avatarUrl])

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) {
      return
    }

    setError(null)

    if (!ALLOWED_TYPES.has(file.type)) {
      setError(labels.invalidType)
      return
    }

    if (file.size > MAX_BYTES) {
      setError(labels.tooLarge)
      return
    }

    setUploading(true)

    const objectPath = `${userId}/avatar`
    const supabase = createClient()

    const { error: uploadError } = await supabase.storage.from("avatars").upload(objectPath, file, {
      upsert: true,
      contentType: file.type,
      cacheControl: "3600",
    })

    if (uploadError) {
      setUploading(false)
      setError(labels.uploadFailed)
      console.error(uploadError.message)
      return
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("avatars").getPublicUrl(objectPath)

    // Bust CDN/browser cache after replace.
    const nextUrl = `${publicUrl}?v=${Date.now()}`

    const { error: updateError } = await supabase
      .from("members")
      .update({ avatar_url: nextUrl })
      .eq("user_id", userId)

    setUploading(false)

    if (updateError) {
      setError(labels.uploadFailed)
      console.error(updateError.message)
      return
    }

    setPreviewUrl(nextUrl)
    router.refresh()
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <Avatar size="2xl" className="bg-brand-green/10 text-brand-green">
          {previewUrl ? (
            <AvatarImage src={previewUrl} alt="" className="object-cover" />
          ) : null}
          <AvatarFallback className="bg-brand-green/10 text-brand-green">
            {initials ? (
              <span className="text-2xl font-semibold">{initials}</span>
            ) : (
              <User className="size-12" aria-hidden="true" strokeWidth={1.5} />
            )}
          </AvatarFallback>
        </Avatar>

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "absolute right-1 bottom-1 inline-flex size-9 items-center justify-center rounded-full",
            "bg-brand-green text-[var(--background)] shadow-sm transition-opacity",
            "hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          )}
          aria-label={labels.changePhoto}
        >
          <Camera className="size-4" aria-hidden="true" />
        </button>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={(event) => void handleFileChange(event)}
        />
      </div>

      {error ? (
        <p className="max-w-[12rem] text-center text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
