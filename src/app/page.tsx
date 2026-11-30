import Link from 'next/link'
import { ArrowRight, Images, QrCode, Send } from 'lucide-react'
import { formatUsd, PRICE_USD_CENTS } from '@/lib/payments/price'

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

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5">
        <span className="text-sm font-semibold tracking-[0.18em]">DETALLEQR</span>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/login" className="text-muted-foreground transition hover:text-foreground">
            Iniciar sesión
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-foreground px-4 py-2 font-semibold text-background transition hover:opacity-90"
          >
            Crear cuenta
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4">
        <section className="max-w-2xl py-16 sm:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Un regalo que no se guarda en un cajón
          </p>
          <h1 className="mt-4 font-serif text-4xl leading-[1.1] tracking-tight sm:text-6xl">
            Convierte tus recuerdos en un regalo que se queda.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Fotos, un video y tus palabras en una carta con su propio enlace y código QR. Tú la editas cuando
            quieras; el enlace y el QR nunca cambian.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Crear mi carta
              <ArrowRight className="size-4" />
            </Link>
            <span className="text-sm text-muted-foreground">
              {formatUsd(PRICE_USD_CENTS)} · pago único, sin suscripción
            </span>
          </div>
        </section>

        <section className="grid gap-8 border-t border-border py-12 sm:grid-cols-3 sm:py-16">
          {steps.map(({ icon: Icon, title, body }) => (
            <div key={title}>
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <h2 className="mt-4 text-base font-semibold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p>
            </div>
          ))}
        </section>

        <section className="mb-16 rounded-xl border border-border bg-card px-6 py-8 sm:px-10">
          <h2 className="font-serif text-2xl tracking-tight">Una carta, un pago</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Pagas {formatUsd(PRICE_USD_CENTS)} una sola vez, cuando tu carta está terminada. Recibes el enlace, el
            QR para descargar y un correo con todo.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            <Link
              href="/templates/graduation"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Ver la plantilla de graduación
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/templates/birthday"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Ver la plantilla de cumpleaños
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>DetalleQR</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="underline-offset-4 transition hover:text-foreground hover:underline">
              Privacidad
            </Link>
            <Link href="/terms" className="underline-offset-4 transition hover:text-foreground hover:underline">
              Términos
            </Link>
            <span>Hecho para regalar recuerdos.</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
