"use client"

import * as React from "react"
import { Camera, Keyboard } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ScanCopy = {
  title: string
  subtitle: string
  startCamera: string
  stopCamera: string
  cameraUnsupported: string
  cameraFailed: string
  manualLabel: string
  manualPlaceholder: string
  submit: string
  scanning: string
  success: string
  duplicate: string
  invalid: string
  failed: string
  pointsLabel: string
}

type CheckInResult = {
  ok: boolean
  reason?: string
  full_name?: string | null
  member_code?: string
  points?: number
  error?: string
}

type MemberScanPanelProps = {
  copy: ScanCopy
}

type BarcodeDetectorLike = {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>
}

type BarcodeDetectorCtor = new (options?: { formats?: string[] }) => BarcodeDetectorLike

function getBarcodeDetector(): BarcodeDetectorCtor | null {
  if (typeof window === "undefined") {
    return null
  }
  return (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector ?? null
}

export function MemberScanPanel({ copy }: MemberScanPanelProps) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null)
  const streamRef = React.useRef<MediaStream | null>(null)
  const scanningRef = React.useRef(false)
  const busyRef = React.useRef(false)
  const lastOkPayloadRef = React.useRef<string | null>(null)

  const [cameraOn, setCameraOn] = React.useState(false)
  const [cameraSupported, setCameraSupported] = React.useState(true)
  const [manualValue, setManualValue] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [result, setResult] = React.useState<CheckInResult | null>(null)

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setCameraOn(false)
  }

  React.useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  async function checkIn(payload: string) {
    const trimmed = payload.trim()
    if (!trimmed || busyRef.current) {
      return
    }

    // Ignore immediate re-reads of the same QR from the camera loop.
    if (lastOkPayloadRef.current === trimmed) {
      return
    }

    busyRef.current = true
    setBusy(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch("/api/members/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload: trimmed }),
      })
      const data = (await response.json()) as CheckInResult & { error?: string }

      if (!response.ok) {
        setError(data.error || copy.failed)
        return
      }

      lastOkPayloadRef.current = trimmed
      if (data.ok || data.reason === "duplicate") {
        // Allow scanning the same person again after the server debounce window.
        window.setTimeout(() => {
          if (lastOkPayloadRef.current === trimmed) {
            lastOkPayloadRef.current = null
          }
        }, 60_000)
      } else {
        lastOkPayloadRef.current = null
      }
      setResult(data)
      setManualValue("")
    } catch {
      setError(copy.failed)
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }

  async function startCamera() {
    setError(null)
    setResult(null)

    const Detector = getBarcodeDetector()
    if (!Detector || !navigator.mediaDevices?.getUserMedia) {
      setCameraSupported(false)
      setError(copy.cameraUnsupported)
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setCameraOn(true)
      setCameraSupported(true)

      const detector = new Detector({ formats: ["qr_code"] })

      const tick = async () => {
        if (!streamRef.current || !videoRef.current) {
          return
        }

        if (!scanningRef.current && videoRef.current.readyState >= 2) {
          scanningRef.current = true
          try {
            const codes = await detector.detect(videoRef.current)
            const value = codes[0]?.rawValue?.trim()
            if (value) {
              await checkIn(value)
            }
          } catch {
            // Keep scanning; transient detect errors are common.
          } finally {
            scanningRef.current = false
          }
        }

        if (streamRef.current) {
          window.setTimeout(() => void tick(), 450)
        }
      }

      void tick()
    } catch {
      setError(copy.cameraFailed)
      stopCamera()
    }
  }

  const statusMessage = result
    ? result.ok
      ? copy.success
      : result.reason === "duplicate"
        ? copy.duplicate
        : copy.failed
    : null

  return (
    <div className="space-y-6">
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {result && statusMessage ? (
        <div
          className={cn(
            "space-y-1 rounded-xl border p-5",
            result.ok
              ? "border-brand-green/40 bg-brand-green/10"
              : "border-brand-yellow/50 bg-brand-yellow/10"
          )}
          role="status"
        >
          <p className="text-sm font-semibold text-foreground">{statusMessage}</p>
          {result.full_name || result.member_code ? (
            <p className="text-sm text-muted-foreground">
              {[result.full_name, result.member_code].filter(Boolean).join(" · ")}
            </p>
          ) : null}
          {typeof result.points === "number" ? (
            <p className="text-sm font-medium text-foreground">
              {copy.pointsLabel}: {result.points}
            </p>
          ) : null}
        </div>
      ) : null}

      <section className="space-y-4 rounded-2xl border border-border bg-card/80 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          {!cameraOn ? (
            <Button type="button" size="lg" onClick={() => void startCamera()} disabled={busy}>
              <Camera className="size-4" aria-hidden="true" />
              {copy.startCamera}
            </Button>
          ) : (
            <Button type="button" variant="outline" size="lg" onClick={stopCamera}>
              {copy.stopCamera}
            </Button>
          )}
          {!cameraSupported ? (
            <p className="text-sm text-muted-foreground">{copy.cameraUnsupported}</p>
          ) : null}
        </div>

        <div
          className={cn(
            "relative overflow-hidden rounded-xl bg-black/90",
            cameraOn ? "aspect-[4/3]" : "hidden"
          )}
        >
          <video
            ref={videoRef}
            className="size-full object-cover"
            playsInline
            muted
            autoPlay
          />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-card/60 p-5">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Keyboard className="size-4 text-muted-foreground" aria-hidden="true" />
          {copy.manualLabel}
        </div>
        <form
          className="flex flex-col gap-3 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault()
            void checkIn(manualValue)
          }}
        >
          <input
            type="text"
            value={manualValue}
            disabled={busy}
            placeholder={copy.manualPlaceholder}
            onChange={(event) => setManualValue(event.target.value)}
            className={cn(
              "flex h-10 w-full flex-1 rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground",
              "outline-none transition-colors placeholder:text-muted-foreground",
              "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
              "disabled:opacity-60"
            )}
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
          />
          <Button type="submit" size="lg" disabled={busy || !manualValue.trim()}>
            {busy ? copy.scanning : copy.submit}
          </Button>
        </form>
      </section>
    </div>
  )
}
