'use client'

import { useState } from 'react'
import { AlertCircle, CheckCircle2, Copy, Download, ExternalLink, Loader2 } from 'lucide-react'
import { formatUsd, PRICE_USD_CENTS } from '@/lib/payments/price'
import { unpublishCardAction } from '@/lib/cards/actions'

type Props = {
  cardId: string
  slug: string
  paid: boolean
  published: boolean
  blockers: string[]
  busy: boolean
  beforePay: () => Promise<boolean>
}

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? '').replace(/\/+$/, '')

export function PublishBar({ cardId, slug, paid, published, blockers, busy, beforePay }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [paying, setPaying] = useState(false)
  const [copied, setCopied] = useState(false)
  const [unpublishing, setUnpublishing] = useState(false)

  const publicUrl = `${SITE_URL}/c/${slug}`

  async function pay() {
    setError(null)
    setPaying(true)
    try {
      const saved = await beforePay()
      if (!saved) {
        setError('No pudimos guardar los últimos cambios. Inténtalo de nuevo.')
        return
      }

      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardId }),
      })
      const body = (await response.json()) as { url?: string; error?: string }
      if (!response.ok || !body.url) throw new Error(body.error ?? 'No pudimos abrir el pago.')
      window.location.assign(body.url)
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : 'No pudimos abrir el pago.')
    } finally {
      setPaying(false)
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(publicUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function unpublish() {
    setUnpublishing(true)
    setError(null)
    const result = await unpublishCardAction(cardId)
    if (result.error) setError(result.error)
    setUnpublishing(false)
  }

  if (paid && published) {
    return (
      <section className="rounded-xl border border-primary/30 bg-primary/5 p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary">
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Tu carta está publicada
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Puedes editar el contenido cuando quieras; el enlace y el QR no cambian.</p>

        <div className="mt-4 flex flex-col gap-3">
          <code className="block w-full break-all rounded-lg border border-border bg-card px-3 py-2 text-xs sm:truncate">
            {publicUrl}
          </code>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
            <button
              type="button"
              onClick={() => void copyLink()}
              className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold transition hover:bg-muted sm:col-span-1"
            >
              <Copy className="size-3.5" aria-hidden="true" />
              {copied ? 'Copiado' : 'Copiar enlace'}
            </button>
            <a
              href={`/api/cards/${cardId}/qr?format=png`}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold transition hover:bg-muted"
            >
              <Download className="size-3.5" aria-hidden="true" />
              QR
            </a>
            <a
              href={`/c/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold transition hover:bg-muted"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              Ver
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void unpublish()}
          disabled={unpublishing}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-muted-foreground underline underline-offset-4 transition hover:bg-muted hover:text-foreground disabled:opacity-50"
        >
          {unpublishing ? 'Despublicando…' : 'Despublicar'}
        </button>
        {error ? <p role="alert" className="mt-2 text-xs text-destructive">{error}</p> : null}
      </section>
    )
  }

  const disabled = blockers.length > 0 || busy || paying

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold">Publicar</h2>
        <span className="text-lg font-semibold">{formatUsd(PRICE_USD_CENTS)}</span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Pago único. Incluye enlace permanente y QR descargable.</p>

      {blockers.length > 0 ? (
        <ul className="mt-4 space-y-1.5">
          {blockers.map((blocker) => (
            <li key={blocker} className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              {blocker}
            </li>
          ))}
        </ul>
      ) : null}

      <button
        type="button"
        onClick={() => void pay()}
        disabled={disabled}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:pointer-events-none disabled:opacity-50"
      >
        {paying ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {paying ? 'Abriendo el pago…' : `Pagar y publicar · ${formatUsd(PRICE_USD_CENTS)}`}
      </button>

      {busy ? <p className="mt-2 text-center text-xs text-muted-foreground">Termina de subir tus archivos para pagar.</p> : null}
      {error ? <p role="alert" className="mt-2 text-center text-xs text-destructive">{error}</p> : null}
    </section>
  )
}
