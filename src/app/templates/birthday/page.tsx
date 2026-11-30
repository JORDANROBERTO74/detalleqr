import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { BirthdayCard } from '@/lib/templates/birthday/card'
import type { BirthdayContent } from '@/lib/templates/birthday/schema'

export const metadata: Metadata = {
  title: 'Plantilla de cumpleaños',
  description:
    'Mira cómo queda una carta de cumpleaños: un pastel con velas, los recuerdos del año y un mensaje con su propio enlace y código QR.',
}

const demoContent: BirthdayContent = {
  name: 'Mamá',
  birthDate: '1968-03-21',
  ageTurning: 58,
  tagline: 'Otro año, otra vuelta al sol.',
  message:
    'Hay cumpleaños que se cuentan en velas, y este se cuenta en todo lo que hemos vivido contigo.\n\nGracias por las tardes de cocina, por las llamadas a deshoras y por seguir siendo el lugar donde todos volvemos. Este año también es tuyo.',
  signature: 'Tus hijos',
  coverPhoto: '',
  gallery: [],
}

export default function BirthdayTemplatePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-5">
        <Link href="/" className="text-sm font-semibold tracking-[0.18em]">
          DETALLEQR
        </Link>
        <Link href="/signup" className="text-sm text-muted-foreground transition hover:text-foreground">
          Crear cuenta
        </Link>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pb-20">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Plantilla</p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">Cumpleaños</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            Una vista previa con datos de ejemplo. Desliza o usa las flechas para recorrer las tarjetas; cuando creas
            la tuya, reemplazas los textos y las fotos.
          </p>
        </div>

        <div className="mx-auto h-[clamp(34rem,78dvh,44rem)] w-full max-w-md overflow-hidden rounded-xl border border-border shadow-sm">
          <BirthdayCard content={demoContent} />
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Crear mi carta
            <ArrowRight className="size-4" />
          </Link>
          <span className="text-sm text-muted-foreground">Pago único al publicar.</span>
        </div>
      </main>
    </div>
  )
}
