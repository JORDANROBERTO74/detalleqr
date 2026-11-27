-- What Stripe actually charged, so coupons and refunds are traceable.

alter table public.orders
  add column stripe_payment_intent text,
  add column amount_total integer;

update public.orders set amount_total = amount_cents where amount_total is null;

create index orders_stripe_payment_intent_idx on public.orders (stripe_payment_intent);
