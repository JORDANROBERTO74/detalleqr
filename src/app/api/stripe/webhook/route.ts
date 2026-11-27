import { NextResponse } from 'next/server'
import type Stripe from 'stripe'
import { getStripe } from '@/lib/payments/stripe'
import { fulfillFromSession, markOrderByPaymentIntent } from '@/lib/payments/fulfill'

export const runtime = 'nodejs'

function intentId(value: string | Stripe.PaymentIntent | null): string | null {
  if (typeof value === 'string') return value
  return value?.id ?? null
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  const signature = request.headers.get('stripe-signature')
  if (!secret || !signature) return NextResponse.json({ error: 'Not configured' }, { status: 400 })

  const payload = await request.text()

  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secret)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
      await fulfillFromSession(event.data.object)
      break
    case 'charge.refunded':
      await markOrderByPaymentIntent(intentId(event.data.object.payment_intent), 'refunded')
      break
    case 'charge.dispute.created':
      await markOrderByPaymentIntent(intentId(event.data.object.payment_intent), 'disputed')
      break
    default:
      break
  }

  return NextResponse.json({ received: true })
}
