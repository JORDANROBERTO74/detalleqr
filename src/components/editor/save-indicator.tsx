'use client'

import { AlertCircle, Check, Loader2 } from 'lucide-react'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export function SaveIndicator({ status, error, onRetry }: { status: SaveStatus; error?: string | null; onRetry?: () => void }) {
  return (
    <p aria-live="polite" className="flex items-center gap-1.5 text-xs text-muted-foreground">
      {status === 'saving' ? (
        <>
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          Guardando…
        </>
      ) : null}
      {status === 'saved' ? (
        <>
          <Check className="size-3.5 text-primary" aria-hidden="true" />
          Guardado
        </>
      ) : null}
      {status === 'error' ? (
        <>
          <AlertCircle className="size-3.5 text-destructive" aria-hidden="true" />
          <span className="text-destructive">{error ?? 'No se pudo guardar.'}</span>
          {onRetry ? (
            <button type="button" onClick={onRetry} className="font-semibold underline underline-offset-2">
              Reintentar
            </button>
          ) : null}
        </>
      ) : null}
    </p>
  )
}
