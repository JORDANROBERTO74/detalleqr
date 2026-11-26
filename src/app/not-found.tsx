import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">Esta página no existe.</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        El enlace puede estar roto o la página ya no está disponible.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-lg bg-foreground px-5 py-3 text-sm font-semibold text-background transition hover:opacity-90"
      >
        Volver al inicio
      </Link>
    </main>
  )
}
