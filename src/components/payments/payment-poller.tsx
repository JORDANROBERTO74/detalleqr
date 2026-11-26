'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

const MAX_ATTEMPTS = 30

export function PaymentPoller({ sessionId }: { sessionId: string }) {
  const router = useRouter()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (attempt >= MAX_ATTEMPTS) return

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/checkout/status?session_id=${encodeURIComponent(sessionId)}`, {
          cache: 'no-store',
        })
        const body = (await response.json()) as { status?: string }
        if (body.status === 'paid' || body.status === 'already') {
          router.refresh()
          return
        }
      } catch {
        // Keep polling: a network blip is not a failed payment.
      }
      setAttempt((current) => current + 1)
    }, 2000)

    return () => window.clearTimeout(timer)
  }, [attempt, sessionId, router])

  if (attempt >= MAX_ATTEMPTS) {
    return (
      <p className="text-sm text-muted-foreground">
        Estamos confirmando tu pago. Te enviamos el enlace y el QR por email en cuanto se apruebe.
      </p>
    )
  }

  return (
    <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      Confirmando el pago…
    </p>
  )
}
