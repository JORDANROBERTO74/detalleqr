'use client'

import { useEffect } from 'react'

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Error</p>
      <h1 className="text-2xl font-semibold tracking-tight">Algo no salió como esperábamos.</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        Vuelve a intentarlo. Si el problema sigue, escríbenos y lo miramos.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
      >
        Reintentar
      </button>
    </main>
  )
}
