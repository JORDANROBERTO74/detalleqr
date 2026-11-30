'use client'

import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'
import type { GraduationCardProps } from '@/lib/templates/graduation/card'
import type { TemplateCardProps } from '@/lib/templates/types'

/**
 * Card components are client components, so the preview picks one from here
 * instead of receiving it as a prop: a function cannot cross the RSC boundary.
 * Each entry is lazy so opening the preview of one template never downloads
 * the other template's letter. `ssr: false` is fine here: the preview lives
 * inside a sheet, and the public page renders the real server-rendered card.
 */
function lazyCard(loader: () => Promise<ComponentType<TemplateCardProps>>) {
  return dynamic(loader, { ssr: false })
}

/** Card components type their content strictly; the registry hands over `unknown`. */
const asCard = (component: ComponentType<GraduationCardProps>): ComponentType<TemplateCardProps> =>
  component as ComponentType<TemplateCardProps>

export const PREVIEW_CARDS: Record<string, ComponentType<TemplateCardProps>> = {
  graduation: lazyCard(() =>
    import('@/lib/templates/graduation/card').then((m) => asCard(m.GraduationCard))
  ),
  birthday: lazyCard(() => import('@/lib/templates/birthday/card').then((m) => m.BirthdayCard)),
}
