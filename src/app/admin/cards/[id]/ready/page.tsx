import type { Metadata } from 'next'
import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireUser } from '@/lib/supabase/server'
import { getCardForUser, type CardDetail } from '@/lib/cards/queries'
import { createAdminClient } from '@/lib/supabase/admin'
import { fulfillCheckoutSession } from '@/lib/payments/fulfill'
import { resolveMediaUrls } from '@/lib/media/urls'
import { QrPanel } from '@/components/cards/qr-panel'
import { PaymentPoller } from '@/components/payments/payment-poller'
import { siteUrl } from '@/lib/email/links'

export const metadata: Metadata = {
  title: 'Tu carta',
}

function Confirming({ sessionId }: { sessionId: string }) {
  return (
    <section className="rounded-xl border border-border bg-card p-6">
      <h2 className="text-sm font-semibold">Estamos confirmando tu pago</h2>
      <div className="mt-3">
        <PaymentPoller sessionId={sessionId} />
      </div>
    </section>
  )
}

async function PaymentResult({ detail, sessionId, userId }: { detail: CardDetail; sessionId?: string; userId: string }) {
  let paid = Boolean(detail.card.paid_at)

  if (!paid) {
    if (!sessionId) {
      return (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-sm font-semibold">Esta carta todavía no está pagada</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Termina la edición y pulsa «Pagar y publicar» para obtener el enlace y el QR.
          </p>
          <Link
            href={`/admin/cards/${detail.card.id}`}
            className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            Volver al editor
          </Link>
        </section>
      )
    }

    const admin = createAdminClient()
    const { data: order } = await admin
      .from('orders')
      .select('user_id, card_id, status')
      .eq('stripe_session_id', sessionId)
      .maybeSingle()

    if (!order || order.user_id !== userId || order.card_id !== detail.card.id) {
      return <Confirming sessionId={sessionId} />
    }

    if (order.status === 'paid') {
      paid = true
    } else {
      const result = await fulfillCheckoutSession(sessionId).catch(() => 'pending' as const)
      paid = result === 'paid' || result === 'already'
      if (!paid) return <Confirming sessionId={sessionId} />
    }
  }

  const { Card } = detail.template
  const media = resolveMediaUrls(detail.media)
  const coverPhoto = typeof detail.content.coverPhoto === 'string' ? detail.content.coverPhoto : ''
  const gallery = Array.isArray(detail.content.gallery) ? (detail.content.gallery as string[]) : []
  const video = typeof detail.content.video === 'string' ? detail.content.video : ''

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-xl border border-primary/30 bg-primary/5 p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Pago confirmado</p>
        <h1 className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">¡Tu carta está publicada!</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ya puedes compartir el enlace y el QR. Si editas la carta, el QR sigue siendo el mismo.
        </p>
      </section>

      <QrPanel
        cardId={detail.card.id}
        slug={detail.card.slug}
        publicUrl={`${siteUrl()}/c/${detail.card.slug}`}
      />

      <section>
        <h2 className="mb-3 text-sm font-semibold">Así la verá quien escanee</h2>
        <div className="mx-auto h-[70dvh] w-full max-w-sm overflow-hidden rounded-xl border border-border">
          <Card
            content={detail.content}
            coverPhotoUrl={media.urlOf(coverPhoto)}
            galleryUrls={media.urlsOf(gallery)}
            videoUrl={media.urlOf(video)}
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/admin/cards/${detail.card.id}`}
          className="inline-flex rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold transition hover:bg-muted"
        >
          Editar mi carta
        </Link>
        <p className="text-xs text-muted-foreground">Pago único. Sin suscripción.</p>
      </div>
    </div>
  )
}

export default async function ReadyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ session_id?: string }>
}) {
  const { id } = await params
  const { session_id: sessionId } = await searchParams
  const { user } = await requireUser()
  const detail = await getCardForUser(user.id, id)

  if (!detail) notFound()

  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-muted" aria-busy="true" aria-label="Confirmando el pago" />}>
      <PaymentResult detail={detail} sessionId={sessionId} userId={user.id} />
    </Suspense>
  )
}
