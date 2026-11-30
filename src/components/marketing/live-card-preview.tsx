'use client'

import { useState } from 'react'
import type { ComponentType } from 'react'
import dynamic from 'next/dynamic'
import { Loader2 } from 'lucide-react'
import type { TemplateSlug } from '@/lib/supabase/database.types'
import type { TemplateCardProps } from '@/lib/templates/types'

/**
 * The landing hero shows the real card component, not a screenshot: this is the
 * only thing a visitor needs to see to understand what they are buying.
 * Each card is loaded lazily so the hero never blocks on both templates.
 */
function lazyCard(loader: () => Promise<ComponentType<TemplateCardProps>>) {
  return dynamic(loader, {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-muted">
        <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden="true" />
      </div>
    ),
  })
}

/**
 * Card components type their `content` strictly; the registry hands over the
 * demo as a plain record, so narrow it here rather than loosening the cards.
 */
const asCard = <P,>(component: ComponentType<P>): ComponentType<TemplateCardProps> =>
  component as unknown as ComponentType<TemplateCardProps>

const DEMO_CARDS: Record<TemplateSlug, ComponentType<TemplateCardProps>> = {
  graduation: lazyCard(() => import('@/lib/templates/graduation/card').then((m) => asCard(m.GraduationCard))),
  birthday: lazyCard(() => import('@/lib/templates/birthday/card').then((m) => asCard(m.BirthdayCard))),
}

type Props = {
  options: { slug: TemplateSlug; name: string; description: string }[]
  demos: Record<TemplateSlug, Record<string, unknown>>
}

export function LiveCardPreview({ options, demos }: Props) {
  const [active, setActive] = useState<TemplateSlug>(options[0].slug)
  const Card = DEMO_CARDS[active]
  const current = options.find((option) => option.slug === active) ?? options[0]

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Phone frame: fixed ratio so the hero never shifts while a card loads. */}
      <div className="relative w-[clamp(15rem,34vw,20rem)] rounded-[2.25rem] border-[6px] border-foreground/85 bg-foreground/85 shadow-[0_30px_70px_-30px_rgba(54,45,40,0.55)]">
        <div className="relative aspect-[9/19] overflow-hidden rounded-[1.75rem] bg-background">
          <Card content={demos[active]} />
        </div>
      </div>

      <div
        role="radiogroup"
        aria-label="Vista previa de plantilla"
        className="flex w-full max-w-[20rem] gap-1 rounded-full border border-border bg-card p-1"
      >
        {options.map((option) => {
          const selected = option.slug === active
          return (
            <label
              key={option.slug}
              className={`flex-1 cursor-pointer rounded-full px-3 py-2 text-center text-xs font-semibold transition-colors ${
                selected ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <input
                type="radio"
                name="preview-template"
                value={option.slug}
                checked={selected}
                onChange={() => setActive(option.slug)}
                className="sr-only"
              />
              {option.name}
            </label>
          )
        })}
      </div>

      <p className="max-w-[20rem] text-center text-xs leading-6 text-muted-foreground">{current.description}</p>
    </div>
  )
}
