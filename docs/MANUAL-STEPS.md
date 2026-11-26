# Manual steps

Everything that cannot be committed: project setup, keys and dashboard switches.

## 1. Supabase

1. Create a project (pick a region close to your customers).
2. Authentication → Providers → Email: disable **Confirm email**; password min 8 with lower/upper/digit.
3. Authentication → URL Configuration: site URL and `https://<domain>/auth/confirm` in the allow list (plus `http://localhost:3000` for dev).
4. Apply the migrations in `supabase/migrations/` (SQL editor or CLI).
5. Storage: migration `20261126100200_storage.sql` creates the public `cards` bucket and its policies.
6. Authentication → Hooks → **Send email**: point to `https://<domain>/api/auth/send-email`, copy the secret into `SEND_EMAIL_HOOK_SECRET`.
7. Optional: Authentication → Hooks → **Before user created** → deploy `supabase/functions/before-user-created` and add its secret.

## 2. Resend

Verify the domain (SPF + DKIM) and set `EMAIL_FROM` to an address on that domain.

## 3. Stripe

1. Copy the secret key to `STRIPE_SECRET_KEY` (`sk_test_…` first).
2. Webhook endpoint `https://<domain>/api/stripe/webhook` with the event `checkout.session.completed` (add `checkout.session.async_payment_succeeded` if you enable delayed methods).
3. Copy the signing secret to `STRIPE_WEBHOOK_SECRET`.
4. Local testing:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Currency is USD and prices come from `src/lib/payments/price.ts`.

## 4. Vercel

1. Import the repository.
2. Environment variables: everything in `.env.example`, per environment.
3. `CRON_SECRET` protects `/api/cron/cleanup-drafts`; the schedule is in `vercel.json` (daily).
4. Set `NEXT_PUBLIC_SITE_URL` to the deployed origin before the first production deploy.

## 5. Smoke test

1. Sign up → welcome email → `/admin` empty state.
2. Create a card → add photos → preview → pay with `4242 4242 4242 4242`.
3. You land on `/ready` with the preview, link and QR; the email arrives with the QR attached.
4. Re-send the webhook: no duplicate order and no second email.
5. Open the QR URL on a phone with the network off Wi-Fi (mobile data).
