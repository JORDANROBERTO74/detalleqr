'use client'

import { useState, useTransition } from 'react'
import { Loader2 } from 'lucide-react'
import { createCardAction } from '@/lib/cards/actions'

export function NewCardForm() {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function create() {
    setError(null)
    startTransition(async () => {
      const result = await createCardAction()
      if (result?.error) setError(result.error)
    })
  }

  return (
    <div>
      <button
        type="button"
        onClick={create}
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
      >
        {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {isPending ? 'Creando…' : 'Crear carta de graduación'}
      </button>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
