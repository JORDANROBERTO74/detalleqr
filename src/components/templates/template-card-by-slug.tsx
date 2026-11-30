'use client'

import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'

/**
 * Renders a template's card by slug on the client. The card components are
 * lazy: a page only downloads the template it actually shows.
 * Kept as a child component so Server Components never touch `next/dynamic`
 * with `ssr: false`, which is only valid in a client boundary.
 */
const CARDS: Record<string, ComponentType<{ content: Record<string, unknown> }>> = {
  graduation: dynamic(() =>
    import('@/lib/templates/graduation/card').then((m) => ({
      default: (props: { content: Record<string, unknown> }) => (
        <m.GraduationCard content={props.content as Parameters<typeof m.GraduationCard>[0]['content']} />
      ),
    }))
  ),
  birthday: dynamic(() =>
    import('@/lib/templates/birthday/card').then((m) => ({
      default: (props: { content: Record<string, unknown> }) => (
        <m.BirthdayCard content={props.content as Parameters<typeof m.BirthdayCard>[0]['content']} />
      ),
    }))
  ),
}

export function TemplateCardBySlug({ slug, content }: { slug: string; content: Record<string, unknown> }) {
  const Card = CARDS[slug]
  if (!Card) return null
  return <Card content={content} />
}
