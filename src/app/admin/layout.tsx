import type { ReactNode } from 'react'
import Link from 'next/link'
import { requireUser } from '@/lib/supabase/server'
import { signOutAction } from '@/lib/auth/actions'

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireUser()

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:text-background"
      >
        Saltar al contenido
      </a>
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
          <Link href="/admin" className="text-sm font-semibold tracking-[0.18em]">
            DETALLEQR
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/settings" className="text-muted-foreground transition hover:text-foreground">
              Ajustes
            </Link>
            <form action={signOutAction}>
              <button type="submit" className="text-muted-foreground transition hover:text-foreground">
                Cerrar sesión
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8">
        {children}
      </main>
    </div>
  )
}
