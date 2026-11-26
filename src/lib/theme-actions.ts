'use server'

import { setThemeCookie } from '@/lib/theme-cookie'
import type { Theme } from '@/lib/theme'

// The theme lives in a cookie only: no table, no per-user row to keep in sync.
export async function saveThemeAction(theme: Theme) {
  if (theme !== 'light' && theme !== 'dark' && theme !== 'system') {
    return { ok: false as const, error: 'Tema no válido.' }
  }
  await setThemeCookie(theme)
  return { ok: true as const }
}
