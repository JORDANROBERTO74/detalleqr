import type { Metadata } from 'next'
import { ForgotPasswordView } from './forgot-password-view'

export const metadata: Metadata = {
  title: 'Restablecer contraseña',
  robots: { index: false, follow: false },
}

export default function ForgotPasswordPage() {
  return (
    <main id="main" className="min-h-screen bg-background text-foreground">
      <div>
        <ForgotPasswordView />
      </div>
    </main>
  )
}
