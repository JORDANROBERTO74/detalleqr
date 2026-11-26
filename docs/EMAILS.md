# Emails

Resend + React Email. Templates live in `src/emails/`, sending in `src/lib/email/send.tsx`.

| Email | Trigger |
| --- | --- |
| Welcome | `signupAction`, after the account is created |
| Password reset | Supabase Auth "send email" hook (`/api/auth/send-email`) |
| Password changed | `resetPasswordAction` and `changePasswordAction` |
| Payment confirmed | `fulfillFromSession`, with the QR as a PNG attachment |

Without `RESEND_API_KEY` every send is logged and skipped, so local auth still works.

## Links

Email links are built from `NEXT_PUBLIC_SITE_URL`, never from request headers: a spoofed `Host` cannot redirect recovery tokens. `siteUrl()` throws in production when the variable is missing.

## Supabase hook

`/api/auth/send-email` verifies `standardwebhooks` with `SEND_EMAIL_HOOK_SECRET`. Only `recovery` is handled; anything else is acknowledged and ignored. A send failure returns `503` with `retry-after` so Supabase retries.

## Environment

```
RESEND_API_KEY=
EMAIL_FROM=DetalleQR <no-reply@yourdomain>
SEND_EMAIL_HOOK_SECRET=
```

Verify the sending domain in Resend (SPF + DKIM) before production. `onboarding@resend.dev` only delivers to the account owner.
