# Roadmap (temporary — delete before deploy)

Status of the v0 build. Code phases are done and verified locally; the unchecked boxes are infrastructure or account work that needs your credentials.

## Done

- [x] Clean baseline: auth, Supabase clients, email, UI primitives, config; no Medora residue outside `LICENSE` and the README attribution
- [x] Rebrand: cookies, storage keys, rate-limit prefix, metadata, emails, legal pages
- [x] Database: `cards`, `card_content`, `media`, `orders`, triggers, RLS, storage bucket and policies
- [x] Graduation template: zod schema, field metadata, shared presentational card, public demo
- [x] Admin: list with skeleton/empty/error, create flow, slot editor with autosave + manual save, preview sheet
- [x] Media: signed upload to Supabase Storage, client compression, progress, limits (7 images, 1 video ≤30 s / 30 MB)
- [x] Publish gate: `publishBlockers()` shared by UI and checkout; price shown on landing and editor
- [x] Stripe Checkout (USD), promo codes, pending order, open-session reuse
- [x] Fulfilment shared by webhook, ready page and status endpoint; atomic `pending → paid` claim; payment email with QR attachment
- [x] `/ready`: instant preview, streamed payment confirmation, poller fallback, link + QR locked until paid
- [x] Public `/c/[slug]` with `noindex` and Open Graph metadata
- [x] Cron: unpaid drafts older than 14 days (storage first), protected by `CRON_SECRET`
- [x] Privacy and terms in Spanish; docs: architecture, data, payments, auth, emails, manual steps
- [x] Verified: `tsc --noEmit`, `eslint .`, 40 Vitest tests, `next build`

## Pending (needs accounts and keys)

- [x] Create the Supabase project (`detalleqr`, `sa-east-1`) and apply migrations 1–5
- [ ] Copy `SUPABASE_SERVICE_ROLE_KEY` from the dashboard into `.env.local`
- [ ] Disable email confirmation and set the site/redirect URLs in Supabase Auth
- [ ] Verify the Resend domain and set `EMAIL_FROM`
- [ ] Configure the Stripe webhook and `STRIPE_WEBHOOK_SECRET`
- [ ] Activate the Supabase "send email" hook (password recovery)
- [ ] Optional: deploy `before-user-created` for distributed signup limiting
- [ ] Set Vercel env vars and the daily cron
- [ ] End-to-end purchase with a real card (1 USD) and a phone scan
- [ ] Delete this file

## Known limits (documented, not bugs)

- One template in v0; adding another means a deploy.
- Media bucket is public with random UUID keys; per-card passwords are v1.
- Video duration is validated in the browser only; no transcoding.
- No refund flow; a Stripe chargeback is resolved manually.
- No staff panel; support uses Supabase and Stripe dashboards.
- Package manager is pnpm 11 (settings live in `pnpm-workspace.yaml`); `pnpm-lock.yaml` is committed.
