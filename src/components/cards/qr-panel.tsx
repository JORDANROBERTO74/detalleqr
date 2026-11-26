'use client'

import { useState } from 'react'
import { Copy, Download, ExternalLink } from 'lucide-react'

export function QrPanel({ cardId, slug, publicUrl }: { cardId: string; slug: string; publicUrl: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(publicUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-col gap-5 sm:flex-row">
        {/* The QR route requires the session cookie, so it is fetched as a normal image. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/api/cards/${cardId}/qr?format=png`}
          alt="Código QR de tu carta"
          width={160}
          height={160}
          className="size-40 shrink-0 rounded-lg border border-border bg-white p-2"
        />

        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">Tu enlace y tu QR</h2>
          <p className="mt-1 text-xs text-muted-foreground">Imprímelo, pégalo en una tarjeta o mándalo por mensaje.</p>

          <code className="mt-3 block truncate rounded-lg border border-border bg-background px-3 py-2 text-xs">
            {publicUrl}
          </code>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void copy()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold transition hover:bg-muted"
            >
              <Copy className="size-3.5" aria-hidden="true" />
              {copied ? 'Copiado' : 'Copiar enlace'}
            </button>
            <a
              href={`/api/cards/${cardId}/qr?format=png`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold transition hover:bg-muted"
            >
              <Download className="size-3.5" aria-hidden="true" />
              PNG
            </a>
            <a
              href={`/api/cards/${cardId}/qr?format=svg`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold transition hover:bg-muted"
            >
              <Download className="size-3.5" aria-hidden="true" />
              SVG
            </a>
            <a
              href={`/c/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold transition hover:bg-muted"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              Ver carta
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
