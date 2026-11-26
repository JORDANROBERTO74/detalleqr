import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { NewCardForm } from './new-card-form'

export const metadata: Metadata = {
  title: 'Nueva carta',
}

export default function NewCardPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Mis cartas
      </Link>

      <div>
        <h1 className="font-serif text-3xl tracking-tight">Plantilla de graduación</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Fotos, nombre y dedicatoria. Después podrás añadir un video y ver cómo queda antes de pagar.
        </p>
      </div>

      <NewCardForm />
    </div>
  )
}
