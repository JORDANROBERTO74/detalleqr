# Authentication

Email + password auth on Supabase (`@supabase/ssr`, HttpOnly cookie sessions). No social providers, no magic links.

## Routes

| Route | Access | Behaviour |
| --- | --- | --- |
| `/login` | public | Honours `?next`, `?reset=1`, `?error=auth`; logged-in users go to `next` or `/admin` |
| `/signup` | public | Name + email + password; creates the session and redirects to `/admin` |
| `/forgot-password` | public | Always the same answer; the link opens the recovery callback |
| `/reset-password` | recovery session | Sets the new password, signs out and returns to `/login?reset=1` |
| `/auth/confirm` | public | Server-side recovery token consumption (works from any device) |
| `/admin/*` | session | `admin/layout.tsx` calls `requireUser()` and redirects to `/login?next=…` |

## Where protection lives

- `src/proxy.ts` only refreshes Supabase cookies and forwards `x-pathname`. It never authorises anything.
- `src/app/admin/layout.tsx` gates the panel. Any page that reads data calls `getAuthUser()`/`requireUser()` itself.
- `getUser()` validates the JWT; `getSession()` is never trusted for a gate.

## Abuse rules

1. Disposable domains (10k+ blocklist) checked in the app and enforced by a database trigger on `auth.users`.
2. One account per mailbox: `canonicalize_email()` normalises plus-tags, Gmail dots and trailing dots; `email_identities` keeps one row per canonical address.
3. Rate limits: login 20/15 min per IP and 10/15 min per email, signup 5/15 min per IP, forgot 10/15 min per IP and 3/15 min per email, password changes 5/15 min. Upstash when configured, in-memory fallback otherwise.

## Environment

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=          # required in production for email links
```

Supabase: disable "Confirm email", password min 8 with lower/upper/digit, site URL and `/auth/confirm` in the allow list.
