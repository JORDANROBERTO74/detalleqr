import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAuthUser } from '@/lib/supabase/server'
import { SignupView } from './signup-view'

export const metadata: Metadata = {
  title: 'Crear cuenta',
  robots: { index: false, follow: false },
}

export default async function SignupPage() {
  const { user } = await getAuthUser()
  if (user) redirect('/admin')

  return (
    <main id="main" className="min-h-screen bg-background text-foreground">
      <div>
        <SignupView />
      </div>
    </main>
  )
}
