import type Stripe from 'stripe'
import { createAdminClient } from '@/lib/supabase/admin'
import { getStripe } from './stripe'
import { sendPaymentEmail } from '@/lib/email/send'
import { siteUrl } from '@/lib/email/links'

export type FulfillResult = 'paid' | 'pending' | 'already' | 'ignored'

function paymentIntentId(session: Stripe.Checkout.Session): string | null {
  if (typeof session.payment_intent === 'string') return session.payment_intent
  return session.payment_intent?.id ?? null
}

/**
 * Publishes a paid card. Called from the webhook, the ready page and the
 * status endpoint — all three race on purpose, and only one wins the
 * `pending -> paid` update. That single UPDATE is the idempotency guard.
 */
export async function fulfillFromSession(session: Stripe.Checkout.Session): Promise<FulfillResult> {
  const cardId = session.metadata?.card_id
  if (!cardId || session.payment_status !== 'paid') return session.payment_status === 'paid' ? 'ignored' : 'pending'

  const supabase = createAdminClient()

  const { data: claimed, error } = await supabase
    .from('orders')
    .update({
      status: 'paid',
      paid_at: new Date().toISOString(),
      amount_total: session.amount_total ?? null,
      currency: session.currency ?? 'usd',
      stripe_payment_intent: paymentIntentId(session),
    })
    .eq('stripe_session_id', session.id)
    .eq('status', 'pending')
    .select('id, email, amount_cents, amount_total, currency, card_id')
    .maybeSingle()

  if (error) throw error

  // Every path makes the card consistent, even when another path already
  // claimed the order (for example a crash between the two updates).
  await supabase
    .from('cards')
    .update({ paid_at: new Date().toISOString(), status: 'published' })
    .eq('id', cardId)
    .is('paid_at', null)

  if (!claimed) return 'already'

  const { data: card } = await supabase.from('cards').select('slug').eq('id', claimed.card_id).maybeSingle()

  if (card) {
    await sendPaymentEmail(claimed.email, {
      amountCents: claimed.amount_total ?? claimed.amount_cents,
      currency: claimed.currency,
      cardUrl: `${siteUrl()}/c/${card.slug}`,
    })
  }

  return 'paid'
}

export async function fulfillCheckoutSession(sessionId: string): Promise<FulfillResult> {
  const session = await getStripe().checkout.sessions.retrieve(sessionId)
  return fulfillFromSession(session)
}

/** Refunds and chargebacks only change the order state; the card stays online. */
export async function markOrderByPaymentIntent(
  paymentIntent: string | null,
  status: 'refunded' | 'disputed'
): Promise<void> {
  if (!paymentIntent) return
  const supabase = createAdminClient()
  await supabase.from('orders').update({ status }).eq('stripe_payment_intent', paymentIntent)
}
