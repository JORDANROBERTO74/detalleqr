import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getAuthUser } from '@/lib/supabase/server'
import { getCardForUser } from '@/lib/cards/queries'
import { publishBlockers } from '@/lib/cards/can-publish'
import { createAdminClient } from '@/lib/supabase/admin'
import { getStripe } from '@/lib/payments/stripe'
import { PRICE_CURRENCY, PRICE_USD_CENTS } from '@/lib/payments/price'
import { rateLimitAsync } from '@/lib/auth/rate-limit'
import { siteUrl } from '@/lib/email/links'

const bodySchema = z.object({ cardId: z.string().uuid() })

export async function POST(request: Request) {
  const { user } = await getAuthUser()
  if (!user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 })

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: 'Cuerpo no válido.' }, { status: 400 })
  }

  const parsed = bodySchema.safeParse(raw)
  if (!parsed.success) return NextResponse.json({ error: 'Datos no válidos.' }, { status: 422 })

  const detail = await getCardForUser(user.id, parsed.data.cardId)
  if (!detail) return NextResponse.json({ error: 'No encontramos esa carta.' }, { status: 404 })

  if (detail.card.paid_at) {
    return NextResponse.json({ url: `/admin/cards/${detail.card.id}/ready` })
  }

  const blockers = publishBlockers(detail.content, detail.media)
  if (blockers.length > 0) {
    return NextResponse.json({ error: blockers[0] }, { status: 422 })
  }

  const limit = await rateLimitAsync(`checkout:${user.id}`, { limit: 10, windowMs: 3_600_000 })
  if (!limit.ok) {
    return NextResponse.json({ error: 'Demasiados intentos. Espera unos minutos.' }, { status: 429 })
  }

  const admin = createAdminClient()
  const { data: existing } = await admin.from('orders').select('*').eq('card_id', detail.card.id).maybeSingle()

  if (existing?.status === 'paid') {
    return NextResponse.json({ url: `/admin/cards/${detail.card.id}/ready` })
  }

  // Reuse an open Checkout session instead of charging twice from two tabs.
  if (existing?.stripe_session_id) {
    const previous = await getStripe()
      .checkout.sessions.retrieve(existing.stripe_session_id)
      .catch(() => null)
    if (previous?.status === 'open' && previous.url) {
      return NextResponse.json({ url: previous.url })
    }
  }

  const stripe = getStripe()
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    currency: PRICE_CURRENCY,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: PRICE_CURRENCY,
          unit_amount: PRICE_USD_CENTS,
          product_data: {
            name: 'Carta DetalleQR · Graduación',
            description: 'Enlace permanente y código QR descargable.',
          },
        },
      },
    ],
    allow_promotion_codes: true,
    customer_email: user.email,
    client_reference_id: detail.card.id,
    metadata: { card_id: detail.card.id, user_id: user.id },
    success_url: `${siteUrl()}/admin/cards/${detail.card.id}/ready?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl()}/admin/cards/${detail.card.id}?checkout=cancelled`,
  })

  if (!session.url) return NextResponse.json({ error: 'No pudimos abrir el pago.' }, { status: 502 })

  if (existing) {
    await admin.from('orders').update({ stripe_session_id: session.id, status: 'pending' }).eq('id', existing.id)
  } else {
    await admin.from('orders').insert({
      card_id: detail.card.id,
      user_id: user.id,
      email: user.email ?? '',
      stripe_session_id: session.id,
      amount_cents: PRICE_USD_CENTS,
      currency: PRICE_CURRENCY,
      status: 'pending',
    })
  }

  return NextResponse.json({ url: session.url })
}
