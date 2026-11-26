import type { ReactNode } from 'react'
import { requireUser } from '@/lib/supabase/server'

export default async function SettingsLayout({ children }: { children: ReactNode }) {
  await requireUser()
  return <main className="mx-auto w-full max-w-2xl px-4 pb-16">{children}</main>
}
