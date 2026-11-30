# Architecture

## Routes

```
/                        landing
/templates/graduation    public demo (no write access)
/templates/birthday      public demo (no write access)
/c/[slug]                published card (public, noindex)
/login /signup /forgot-password /reset-password
/admin                   card list (session required)
/admin/cards/new
/admin/cards/[id]        editor: slots, media, preview, pay
/admin/cards/[id]/ready  payment confirmation + link + QR
/settings
/api/checkout            creates the Stripe session
/api/checkout/status     polling fallback while Stripe confirms
/api/stripe/webhook      signature-verified fulfilment
/api/uploads/presign     signed upload to Supabase Storage
/api/media               registers or deletes a media row
/api/cards/[id]/qr       PNG/SVG for the owner
/api/cron/cleanup-drafts deletes unpaid drafts older than 14 days
```

## Flow

1. Signup (welcome email) → `/admin`.
2. Create a card: `cards` row with a random 10-char slug, `card_content` with `{}`.
3. Edit: autosaved partial content, media uploaded straight to Storage; rows are registered after the upload.
4. Pay: `/api/checkout` validates the card, creates a `pending` order, opens Stripe Checkout.
5. Fulfilment: webhook, `/ready` and `/api/checkout/status` all call `fulfillFromSession`. The `orders` update from `pending` to `paid` is the idempotency guard; only the winner sends the email.
6. Publish: the same fulfilment sets `cards.paid_at` and `status='published'`. A database trigger refuses a published card without `paid_at`.
7. Share: `/c/[slug]` is readable by anonymous users only while published; the QR is generated from the slug and never changes.

## Layers

- `src/app` — routes. Server Components fetch, Server Actions mutate.
- `src/components` — `ui/` primitives, `app/` layout pieces, `cards/`, `editor/`, `payments/`.
- `src/lib` — `auth`, `cards`, `media`, `payments`, `templates`, `email`, `qr`, `supabase`.
- `src/lib/templates/<slug>` — schema (zod), field metadata and the presentational card.
- `src/lib/templates/<slug>/template.tsx` — the `TemplateDefinition` that registers them, and `src/lib/templates/index.ts` holds the registry, `getTemplate()` and the `'graduation' | 'birthday'` slug type.

The card component is shared by the editor preview, the ready page and the public page so they can never drift.

## Templates

Everything that differs between templates lives behind `cards.template_slug`:

- **Server** — `getCardForUser` / `getPublicCardBySlug` resolve the definition and return it on `CardDetail`. Content validation (`parseContent`, `parseLooseContent`, `parseCardContentForSave`, `publishBlockers`), the metadata in `generateMetadata`, the Checkout product name and the `template_slug` written by `createCardAction` all come from it.
- **Browser** — a function or a zod schema cannot cross the RSC boundary, so the editor resolves its fields and schema from `src/components/editor/template-registry.ts`, and the preview picks its card from `src/components/editor/preview-registry.ts` (lazy, so one template's letter never ships with the other's preview). `login-view.tsx` uses the same pattern for `loginSchema`.
- **Data** — `cards_template_slug_check` lists the allowed slugs. The database cannot import the registry, so `src/lib/templates/index.test.ts` asserts both lists match.

A row whose slug this build does not know is rendered with the default template (`getTemplateOrDefault`) rather than 404-ed: a published card is already printed behind a QR. `saveCardAction` still refuses to save it, because it cannot validate content it has no schema for.

### Adding a template

1. New folder `src/lib/templates/<slug>/` with `schema.ts`, `fields.ts`, `card.tsx`, `card.module.css` and `template.tsx`.
2. Add it to `templates` in `src/lib/templates/index.ts`, to `database.types.ts` (`TemplateSlug`) and to both editor registries.
3. Migration widening `cards_template_slug_check`.
4. Demo page at `src/app/templates/<slug>/page.tsx`.

## Conventions

- Code, routes, columns and tests in English; every user-facing string in Spanish.
- Authorization on every read and write: session first, then resource ownership.
- `proxy.ts` refreshes cookies only.
