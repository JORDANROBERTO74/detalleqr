# Manual steps

Everything that cannot be committed: project setup, keys and dashboard switches.

## 0. Current state

| Item | Status |
| --- | --- |
| Supabase project | created: `detalleqr` · ref `rijitnftliglgzequsea` · `sa-east-1` |
| API URL | `https://rijitnftliglgzequsea.supabase.co` |
| Migrations | applied: `email_identities`, `cards`, `rls`, `storage`, `disposable_domains`, `security_hardening`, `storage_limits`, `order_payment_details`, `data_integrity`, `merge_select_policies` (10,115 domains) |
| **Pending migration** | `template_registry` — widens `cards_template_slug_check` to allow `birthday`. Creating a birthday card fails until it is applied. |
| Storage bucket | `cards` created (public reads, owner writes, 30 MB / MIME allowlist) |
| `.env.local` | URL, anon key and `CRON_SECRET` filled |
| **Pending** | service role key, email confirmation off, site URL, Resend, Stripe, Vercel |

## 1. Supabase

1. **Project Settings → API**: copy the `service_role` key into `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`. Nothing that touches payments, cron or admin reads works without it.
2. Authentication → Providers → Email: disable **Confirm email**; password min 8 with lower/upper/digit.
3. Authentication → URL Configuration: Site URL `http://localhost:3000`, and add `http://localhost:3000/auth/confirm` (plus the production equivalents) to the allow list.
4. Migrations are already applied, except `20261129100000_template_registry.sql`, which must be run before anyone creates a birthday card. To re-apply them on another project, run the files in `supabase/migrations/` in filename order (SQL editor or CLI). Remote versions are timestamped at application time, so `supabase db push` would see them as unapplied.
5. Storage: bucket `cards` and its four policies already exist.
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
6. Repeat 2 once per template (`/templates/birthday` demo shows how it should look), and confirm an existing graduation card still opens and edits without changes.
