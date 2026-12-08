"use client"

import Image from "next/image"
import { Dialog as DialogPrimitive } from "radix-ui"
import { QrCode, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type MemberQrButtonProps = {
  qrDataUrl: string
  memberCode: string
  title: string
  hint: string
  openLabel: string
}

export function MemberQrButton({
  qrDataUrl,
  memberCode,
  title,
  hint,
  openLabel,
}: MemberQrButtonProps) {
  return (
    <DialogPrimitive.Root>
      <DialogPrimitive.Trigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          aria-label={openLabel}
          className="shrink-0"
        >
          <QrCode className="size-5" />
        </Button>
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={cn(
            "fixed inset-0 z-50 bg-black/50",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
          )}
        />
        <DialogPrimitive.Content
          className={cn(
            "fixed top-1/2 left-1/2 z-50 w-[min(100vw-2rem,22rem)] -translate-x-1/2 -translate-y-1/2",
            "rounded-2xl border border-border bg-background p-6 shadow-lg outline-none",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
          )}
        >
          <DialogPrimitive.Close className="absolute top-4 right-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>

          <div className="space-y-4">
            <div className="space-y-1 pr-6">
              <DialogPrimitive.Title className="text-lg font-semibold text-foreground">
                {title}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-sm text-muted-foreground">
                {hint}
              </DialogPrimitive.Description>
            </div>

            <div className="flex flex-col items-center gap-3">
              <div className="rounded-xl bg-white p-3 shadow-sm">
                <Image
                  src={qrDataUrl}
                  alt={`QR code for ${memberCode}`}
                  width={280}
                  height={280}
                  unoptimized
                  className="size-[220px] sm:size-[260px]"
                />
              </div>
              <p className="font-mono text-xs tracking-wide text-muted-foreground">
                {memberCode}
              </p>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
