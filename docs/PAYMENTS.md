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
5. Reuses an open Checkout session if one exists (two tabs cannot create two charges).
6. Creates the session with `metadata.card_id`, `client_reference_id`, `customer_email`, and `success_url=/admin/cards/{id}/ready?session_id=…`.

## Fulfilment

`fulfillFromSession(session)` is shared by the webhook, the ready page and the status endpoint.

1. `UPDATE orders … WHERE stripe_session_id = ? AND status = 'pending' RETURNING …`. No row means another path already handled it: no second email.
2. `UPDATE cards SET paid_at, status='published' WHERE id = ? AND paid_at IS NULL`, always executed so a crash between the two updates converges.
3. The winner sends the payment email with the QR attached.

The ready page verifies `session_id` against `orders.user_id` and `orders.card_id` before trusting it, then retrieves the session from Stripe. The success URL alone never grants anything.

## Refunds

There is no refund flow. A chargeback can still arrive from Stripe; it is not linked to a card in v0 — resolve manually in the Stripe dashboard.
