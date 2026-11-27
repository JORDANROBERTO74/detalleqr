# DetalleQR

A Spanish-language gifting SaaS: create a card with photos, words and a video, pay once, and share it behind a permanent QR code.

**Status:** feature-complete for v0. Infrastructure (Supabase project, Stripe keys, Resend domain) is configured per [`docs/MANUAL-STEPS.md`](docs/MANUAL-STEPS.md).

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind 4 · Supabase (Postgres, Auth, Storage) · Stripe Checkout · Resend · Vercel.

## Run it locally

Requires Node.js >= 20.9 and pnpm 11 (pinned in `packageManager`; `corepack enable` installs it).

```bash
pnpm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
pnpm run dev
```

Fill `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`, then in the Supabase dashboard:

1. Authentication → Providers → Email: disable **Confirm email**.
2. Authentication → URL Configuration: Site URL `http://localhost:3000`, redirect `http://localhost:3000/auth/confirm`.
3. Apply the migrations in `supabase/migrations/`.

Without `RESEND_API_KEY`, `STRIPE_SECRET_KEY` or the Upstash credentials the app still runs: emails are logged and skipped, payments return an error, and rate limiting falls back to memory.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm run dev` | Start the dev server |
| `pnpm run build` | Production build (runs type checking) |
| `pnpm start` | Serve the production build |
| `pnpm run lint` | ESLint across the repo |
| `pnpm test` | Run the Vitest unit tests |
| `pnpm run email` | Preview the React Email templates |

## Flow

Landing → signup → `/admin` → edit a card (autosave, uploads, preview) → pay with Stripe → the card is published and you get the link and QR on screen and by email.

## Conventions

- Code, routes, database columns, tests and docs are in English. Every user-facing string is in Spanish.
- Server Components by default; `"use client"` only for forms, uploads and polling.
- Authorization lives in the page/layout/action that reads data, never in `proxy.ts`.
- Media keys are stored in the database; public URLs are built at render time, so storage can move without touching rows.

## Docs

- [Architecture](docs/ARCHITECTURE.md) — routes, flow and layers
- [Data](docs/DATA.md) — tables, RLS, storage and the proof script
- [Payments](docs/PAYMENTS.md) — checkout, fulfilment and idempotency
- [Auth contract](docs/AUTH.md) — sessions, gating, rate limits, disposable domains
- [Emails](docs/EMAILS.md) — Resend, Auth Hooks and templates
- [Manual steps](docs/MANUAL-STEPS.md) — keys, deploy and hooks

## Licence

MIT — see [LICENSE](LICENSE). The auth layer is derived from [Medora](https://github.com/JORDANROBERTO74/medora) (MIT).
