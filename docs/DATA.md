# Data

Four tables plus Supabase Storage. PostgreSQL, `timestamptz`, `text` + `check` constraints.

| Table | Purpose | Keys |
| --- | --- | --- |
| `cards` | one row per card | `user_id → auth.users`, `slug` unique, `status` draft/published |
| `card_content` | the template payload | `card_id` PK, `data jsonb` |
| `media` | uploaded files | `card_id → cards`, `object_key` unique |
| `orders` | one payment per card | `card_id` unique, `stripe_session_id` unique, `stripe_payment_intent` |

## Rules in the database

- `cards_enforce_publish_rules`: `status='published'` requires `paid_at`; sets `published_at`. A user JWT can never change `paid_at`, `published_at`, `slug`, `user_id`, or publish an unpaid card — only the service role or direct SQL can.
- `cards_template_slug_check`: `template_slug in ('graduation', 'birthday')`. The list must match `src/lib/templates/index.ts`; `index.test.ts` asserts it, because the database cannot import the registry.
- `card_content_set_updated_at`: maintains `updated_at`.
- `orders.card_id` is unique: a second Checkout session reuses the row instead of creating another charge path.
- Media objects live at `{card_id}/{media_id}.{ext}`; the first folder is the authorization boundary (the bucket-level limits cap size and MIME).

## RLS

- `cards`: owner reads and writes; anonymous reads only `status='published'`.
- `card_content` and `media`: access derived from the card, for both owner and anonymous published reads.
- `orders`: the owner can read; writes only from the service role (checkout, webhook, cron).
- Policies use `(select auth.uid())` so the value is evaluated once per statement.

## Storage

Bucket `cards` is public for reads (unlisted cards, random UUID keys) and write-restricted to the card owner.

## Proof script

Run as two signed-in users (A and B) in the SQL editor with `set request.jwt.claims` or through the app:

```sql
-- as A: visible
select count(*) from cards where user_id = auth.uid();
-- as B: must be 0
select count(*) from cards where user_id = '<A uuid>';
-- as anon: only published
select count(*) from cards where status <> 'published';
```

Also verify: inserting media for another user's card fails, and updating a card to `published` without `paid_at` raises `card requires payment before publishing`.
