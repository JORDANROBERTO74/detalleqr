import Link from 'next/link'
import { ArrowRight, Images, QrCode, Send } from 'lucide-react'
import { formatUsd, PRICE_USD_CENTS } from '@/lib/payments/price'
import { listTemplates, templateDemos } from '@/lib/templates'
import type { TemplateSlug } from '@/lib/supabase/database.types'
import { LiveCardPreview } from '@/components/marketing/live-card-preview'

const steps = [
  {
    icon: Images,
    title: 'Elige y escribe',
    body: 'Sube tus fotos, graba un video corto y escribe lo que nunca te atreves a decir en voz alta.',
  },
  {
    icon: Send,
    title: 'Paga y publica',
    body: 'Un pago único. Cuando publicas, tu carta queda online con un enlace que no cambia nunca.',
  },
  {
    icon: QrCode,
    title: 'Regala el QR',
    body: 'Imprime el código, escríbelo en una tarjeta o mándalo por mensaje. Quien lo escanee la ve.',
  },
]

const highlights = [
  'El enlace nunca cambia',
  'La editas cuando quieras, aunque ya esté publicada',
  'El QR se descarga listo para imprimir',
  'Sin suscripción',
]

export default function HomePage() {
  const options = listTemplates()

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5">
        <span className="text-sm font-semibold tracking-[0.18em]">DETALLEQR</span>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/login" className="text-muted-foreground transition-colors hover:text-foreground">
            Iniciar sesión
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-foreground px-4 py-2 font-semibold text-background transition-opacity hover:opacity-90"
          >
            Crear cuenta
          </Link>
        </nav>
      </header>

      <main id="main" className="mx-auto w-full max-w-5xl px-4">
        {/* Hero: the real card, live, next to the pitch. */}
        <section className="grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:py-24">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Un regalo que no se guarda en un cajón
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Convierte tus recuerdos en un regalo que se queda.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
              Fotos, un video y tus palabras en una carta con su propio enlace y código QR. Tú la editas
              cuando quieras; el enlace y el QR nunca cambian.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Empezar mi carta
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <span className="text-sm text-muted-foreground">
                <span className="font-semibold tabular-nums text-foreground">{formatUsd(PRICE_USD_CENTS)}</span> · pago
                único, sin suscripción
              </span>
            </div>

            <ul className="mt-8 grid gap-2 text-sm text-muted-foreground">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:justify-self-end">
            <LiveCardPreview options={options} demos={templateDemos as Record<TemplateSlug, Record<string, unknown>>} />
          </div>
        </section>

        <section className="grid gap-8 border-t border-border py-12 sm:grid-cols-3 sm:py-16" aria-labelledby="how-title">
          <h2 id="how-title" className="sr-only">
            Cómo funciona
          </h2>
          {steps.map(({ icon: Icon, title, body }, index) => (
            <div key={title}>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                <Icon className="size-4 text-primary" aria-hidden="true" />
                <span className="tabular-nums">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="mt-3 text-base font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p>
            </div>
          ))}
        </section>

        <section className="mb-16 rounded-xl border border-border bg-card px-6 py-8 sm:px-10" aria-labelledby="templates-title">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="templates-title" className="font-serif text-2xl tracking-tight">
              Dos plantillas, una misma idea
            </h2>
            <span className="text-sm tabular-nums text-muted-foreground">{formatUsd(PRICE_USD_CENTS)} por carta</span>
          </div>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Pagas una sola vez, cuando tu carta está terminada. Recibes el enlace, el QR para descargar y un correo
            con todo.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {options.map((option) => (
              <Link
                key={option.slug}
                href={`/templates/${option.slug}`}
                className="group rounded-lg border border-border bg-background p-4 transition-colors hover:border-primary/40"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold">{option.name}</span>
                  <ArrowRight
                    className="size-4 text-primary transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{option.description}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>DetalleQR</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="underline-offset-4 transition-colors hover:text-foreground hover:underline">
              Privacidad
            </Link>
            <Link href="/terms" className="underline-offset-4 transition-colors hover:text-foreground hover:underline">
              Términos
            </Link>
            <span>Hecho para regalar recuerdos.</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
