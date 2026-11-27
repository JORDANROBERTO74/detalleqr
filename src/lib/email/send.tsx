import { Resend } from 'resend'
import type { ReactElement } from 'react'
import { PasswordChangedEmail } from '@/emails/password-changed-email'
import { PasswordResetEmail } from '@/emails/password-reset-email'
import { PaymentConfirmedEmail } from '@/emails/payment-confirmed-email'
import { WelcomeEmail } from '@/emails/welcome-email'
import { buildAdminUrl, buildForgotUrl } from './links'
import { qrPng } from '@/lib/qr/generate'
import { formatCurrency } from '@/lib/payments/price'

const DEFAULT_FROM = 'DetalleQR <onboarding@resend.dev>'

let client: Resend | null | undefined

function getResend(): Resend | null {
  if (client !== undefined) return client
  const apiKey = process.env.RESEND_API_KEY?.trim()
  client = apiKey ? new Resend(apiKey) : null
  return client
}

/** Sends one transactional email. Without RESEND_API_KEY it skips (dev) instead of failing the action. */
export async function sendEmail(input: {
  to: string
  subject: string
  react: ReactElement
  attachments?: { filename: string; content: Buffer }[]
}): Promise<boolean> {
  const resend = getResend()
  if (!resend) {
    console.warn(`[email] RESEND_API_KEY missing; skipped "${input.subject}"`)
    return false
  }

  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM?.trim() || DEFAULT_FROM,
    to: input.to,
    subject: input.subject,
    react: input.react,
    attachments: input.attachments,
  })

  if (error) {
    console.error(`[email] "${input.subject}" failed: ${error.message}`)
    return false
  }
  return true
}

export function sendWelcomeEmail(to: string, name: string): Promise<boolean> {
  return sendEmail({
    to,
    subject: 'Bienvenido a DetalleQR',
    react: <WelcomeEmail name={name} adminUrl={buildAdminUrl()} />,
  })
}

export function sendPasswordResetEmail(to: string, resetUrl: string): Promise<boolean> {
  return sendEmail({
    to,
    subject: 'Restablece tu contraseña · DetalleQR',
    react: <PasswordResetEmail resetUrl={resetUrl} />,
  })
}

export function sendPasswordChangedEmail(to: string): Promise<boolean> {
  return sendEmail({
    to,
    subject: 'Tu contraseña de DetalleQR cambió',
    react: <PasswordChangedEmail forgotUrl={buildForgotUrl()} />,
  })
}

export async function sendPaymentEmail(
  to: string,
  input: { amountCents: number; currency: string; cardUrl: string }
): Promise<boolean> {
  const amount = formatCurrency(input.amountCents, input.currency)
  const qr = await qrPng(input.cardUrl)

  return sendEmail({
    to,
    subject: 'Tu carta está publicada · DetalleQR',
    react: <PaymentConfirmedEmail cardUrl={input.cardUrl} amount={amount} />,
    attachments: [{ filename: 'detalleqr-qr.png', content: qr }],
  })
}
