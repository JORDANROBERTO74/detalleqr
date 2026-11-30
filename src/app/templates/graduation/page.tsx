import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { GraduationCard } from '@/lib/templates/graduation/card'
import type { GraduationContent } from '@/lib/templates/graduation/schema'

export const metadata: Metadata = {
  title: 'Plantilla de graduación',
  description:
    'Mira cómo queda una carta de graduación: fotos, dedicatoria y un video con su propio enlace y código QR.',
}

const demoContent: GraduationContent = {
  name: 'María Fernanda Rojas',
  degree: 'Licenciatura en Arquitectura',
  university: 'Universidad Mayor de San Simón',
  graduationYear: 2026,
  graduationDate: '2026-11-27',
  tagline: 'Lo logramos.',
  message:
    'Cinco años de maquetas, café y desvelos, y hoy te vemos cruzar ese escenario. No fue fácil, pero nunca dejaste de intentarlo.\n\nGracias por enseñarnos que la constancia también es una forma de amor. Este logro es tuyo, pero lo celebramos todos.',
  signature: 'Con todo nuestro orgullo, tu familia',
  coverPhoto: '',
  gallery: [],
  video: '',
}

export default function GraduationTemplatePage() {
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
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Plantilla
          </p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">Graduación</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            Esta es una vista previa con datos de ejemplo. Cuando creas la tuya, reemplazas los textos y las
            fotos, y eliges si quieres añadir un video.
          </p>
        </div>

        <div className="mx-auto h-[clamp(34rem,78dvh,44rem)] w-full max-w-md overflow-hidden rounded-xl border border-border shadow-sm">
          <GraduationCard content={demoContent} />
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
