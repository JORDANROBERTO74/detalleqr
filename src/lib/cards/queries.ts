import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import type { CardRow, MediaRow } from '@/lib/supabase/database.types'
import { getTemplateOrDefault, type TemplateDefinition } from '@/lib/templates'

export type CardSummary = Pick<
  CardRow,
  'id' | 'slug' | 'status' | 'template_slug' | 'paid_at' | 'created_at'
>

/** Newest cards shown in /admin; beyond this the list needs real pagination. */
export const MAX_CARDS_LISTED = 50

export type CardDetail = {
  card: CardRow
  /** The template the row says it is; the schema, fields and card come from here. */
  template: TemplateDefinition
  content: Record<string, unknown>
  media: MediaRow[]
}

/** Drafts are allowed to be incomplete; publishing validates the full schema. */
export function parseLooseContent(data: unknown, template: TemplateDefinition): Record<string, unknown> {
  const empty = template.emptyContent as Record<string, unknown>
  const parsed = template.partialSchema.safeParse(data ?? {})
  if (!parsed.success) return { ...empty }
  return { ...empty, ...(parsed.data as Record<string, unknown>) }
}

export function parseContent(data: unknown, template: TemplateDefinition): Record<string, unknown> | null {
  const parsed = template.schema.safeParse(data ?? {})
  return parsed.success ? (parsed.data as Record<string, unknown>) : null
}

export const getUserCards = cache(async (userId: string): Promise<CardSummary[]> => {
  const supabase = await createClient()
  const { data } = await supabase
    .from('cards')
    .select('id, slug, status, template_slug, paid_at, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(MAX_CARDS_LISTED)

  return data ?? []
})

export const getCardForUser = cache(async (userId: string, cardId: string): Promise<CardDetail | null> => {
  const supabase = await createClient()

  const { data: card } = await supabase
    .from('cards')
    .select('*')
    .eq('id', cardId)
    .eq('user_id', userId)
    .maybeSingle()

  if (!card) return null

  const template = getTemplateOrDefault(card.template_slug)

  const [{ data: content }, { data: media }] = await Promise.all([
    supabase.from('card_content').select('data').eq('card_id', card.id).maybeSingle(),
    supabase.from('media').select('*').eq('card_id', card.id).order('sort_order', { ascending: true }),
  ])

  return {
    card,
    template,
    content: parseLooseContent(content?.data, template),
    media: media ?? [],
  }
})

export const getPublicCardBySlug = cache(async (slug: string) => {
  const supabase = await createClient()

  const { data: card } = await supabase
    .from('cards')
    .select('id, slug, template_slug, status, published_at')
    .eq('slug', slug)
    .maybeSingle()

  if (!card || card.status !== 'published') return null

  const template = getTemplateOrDefault(card.template_slug)

  const [{ data: content }, { data: media }] = await Promise.all([
    supabase.from('card_content').select('data').eq('card_id', card.id).maybeSingle(),
    supabase.from('media').select('*').eq('card_id', card.id).order('sort_order', { ascending: true }),
  ])

  const parsed = parseContent(content?.data, template)
  if (!parsed) return null

  return { card, template, content: parsed, media: media ?? [] }
})
