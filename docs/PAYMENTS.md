# Payments

Stripe Checkout (hosted, USD). No publishable key and no Stripe.js: the browser is redirected to Stripe, so the CSP stays strict and there is no PCI surface.

## Price

`src/lib/payments/price.ts`: `PRICE_USD_CENTS = 1700`. The amount is computed on the server only; the client never sends a price. Coupons are native Stripe promotion codes (`allow_promotion_codes: true`), so there is no coupon code in our database or UI.

## Checkout

`POST /api/checkout`:

1. Session required; the card must belong to the user.
2. Refuses when `paid_at` is set (returns the ready page instead).
3. Refuses when `publishBlockers()` is not empty: invalid schema, no photo, too many photos, missing or oversized video.
4. Rate limited per user.
5. Creates the order row first (`upsert` on the unique `card_id`), reuses an open session, then claims the session id with a compare-and-set (`stripe_session_id` must still hold the value it read). Two tabs get one live session; the loser's session is expired.
6. Stripe Checkout is opened in Spanish (`locale: 'es'`), USD, with promotion codes.

## Fulfilment

`fulfillFromSession(session)` is shared by the webhook, the ready page and the status endpoint.

1. `UPDATE orders … WHERE stripe_session_id = ? AND status = 'pending' RETURNING …`. No row means another path already handled it: no second email. The same update stores `amount_total` and `stripe_payment_intent`.
2. `UPDATE cards SET paid_at, status='published' WHERE id = ? AND paid_at IS NULL`, always executed so a crash between the two updates converges.
3. The winner sends the payment email with the QR attached and the amount actually charged (after coupons).

The ready page verifies `session_id` against `orders.user_id` and `orders.card_id` before trusting it, then retrieves the session from Stripe. The success URL alone never grants anything.

## Refunds

There is no refund flow in the app. A Stripe refund or chargeback still arrives at the webhook and marks the order `refunded`/`disputed` by `stripe_payment_intent`; the card stays online.
