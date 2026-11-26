import { describe, expect, it } from 'vitest'
import { render } from 'react-email'
import { PasswordChangedEmail } from '@/emails/password-changed-email'
import { PasswordResetEmail } from '@/emails/password-reset-email'
import { WelcomeEmail } from '@/emails/welcome-email'

describe('email templates', () => {
  it('renders the welcome email with the admin link', async () => {
    const html = await render(<WelcomeEmail name="Ana" adminUrl="https://detalleqr.app/admin" />)

    expect(html).toContain('Ana')
    expect(html).toContain('https://detalleqr.app/admin')
  })

  it('renders the password reset email with the recovery link', async () => {
    const url = 'https://detalleqr.app/auth/confirm?token_hash=abc&type=recovery'
    const html = await render(<PasswordResetEmail resetUrl={url} />)

    expect(html).toContain('https://detalleqr.app/auth/confirm?token_hash=abc&amp;type=recovery')
  })

  it('renders the password changed email with the forgot link', async () => {
    const html = await render(<PasswordChangedEmail forgotUrl="https://detalleqr.app/forgot-password" />)

    expect(html).toContain('https://detalleqr.app/forgot-password')
  })
})
