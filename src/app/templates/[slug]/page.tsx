import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { getTemplate, templateDemos, isTemplateSlug } from '@/lib/templates'
import { TemplateCardBySlug } from '@/components/templates/template-card-by-slug'

type Params = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return [{ slug: 'graduation' }, { slug: 'birthday' }]
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const template = getTemplate(slug)
  if (!template) return { title: 'Plantilla no encontrada' }

  return {
    title: `Plantilla de ${template.name.toLowerCase()}`,
    description: `${template.description} Mira cómo queda y crea la tuya.`,
  }
}

export default async function TemplateDemoPage({ params }: Params) {
  const { slug } = await params
  const template = getTemplate(slug)
  const demo = isTemplateSlug(slug) ? templateDemos[slug] : undefined

  if (!template || !demo) {
    return (
      <main id="main" className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-serif text-3xl tracking-tight">Esa plantilla no existe</h1>
        <Link href="/" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          Volver al inicio
        </Link>
      </main>
    )
  }

  const includes = [
    'Fotos con recuerdos',
    ...(template.supportsVideo ? ['Un video corto'] : []),
    'Tu dedicatoria con firma',
    'Enlace permanente y QR',
  ]

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5">
        <Link href="/" className="text-sm font-semibold tracking-[0.18em]">
          DETALLEQR
        </Link>
        <Link
          href="/signup"
          className="rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-90"
        >
          Crear cuenta
        </Link>
      </header>

      <main id="main" className="mx-auto w-full max-w-5xl px-4 pb-20">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Inicio
        </Link>

        <div className="mt-6 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
          <div className="max-w-lg lg:sticky lg:top-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Plantilla</p>
            <h1 className="mt-2 font-serif text-4xl leading-tight tracking-tight sm:text-5xl">{template.name}</h1>
            <p className="mt-4 text-base leading-7 text-muted-foreground">{template.description}</p>

            <p className="mt-6 text-sm leading-6 text-muted-foreground">
              Estás viendo la carta real con datos de ejemplo. Desliza o usa las flechas para recorrerla completa.
            </p>

            <ul className="mt-6 grid gap-2 text-sm">
              {includes.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="size-4 text-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Empezar mi carta
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <span className="text-sm text-muted-foreground">Pago único al publicar.</span>
            </div>
          </div>

          <div className="lg:justify-self-end">
            <div className="relative w-full max-w-md rounded-[2.25rem] border-[6px] border-foreground/85 bg-foreground/85 shadow-[0_30px_70px_-30px_rgba(54,45,40,0.55)]">
              <div className="relative h-[clamp(32rem,74dvh,42rem)] overflow-hidden rounded-[1.75rem] bg-background">
                <TemplateCardBySlug slug={slug} content={demo} />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
