import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import type { CardRow, MediaRow } from '@/lib/supabase/database.types'
import { graduationSchema, emptyGraduationContent, type GraduationContent } from '@/lib/templates/graduation/schema'

export type CardSummary = Pick<
  CardRow,
  'id' | 'slug' | 'status' | 'template_slug' | 'paid_at' | 'created_at'
>

/** Newest cards shown in /admin; beyond this the list needs real pagination. */
export const MAX_CARDS_LISTED = 50

export type CardDetail = {
  card: CardRow
  content: GraduationContent
  media: MediaRow[]
}

/** Drafts are allowed to be incomplete; publishing validates the full schema. */
export function parseLooseContent(data: unknown): GraduationContent {
  const parsed = graduationSchema.partial().safeParse(data ?? {})
  return parsed.success ? { ...emptyGraduationContent, ...parsed.data } : emptyGraduationContent
}

export function parseContent(data: unknown): GraduationContent | null {
  const parsed = graduationSchema.safeParse(data ?? {})
  return parsed.success ? parsed.data : null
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

  const [{ data: content }, { data: media }] = await Promise.all([
    supabase.from('card_content').select('data').eq('card_id', card.id).maybeSingle(),
    supabase.from('media').select('*').eq('card_id', card.id).order('sort_order', { ascending: true }),
  ])

  return {
    card,
    content: parseLooseContent(content?.data),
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

  const [{ data: content }, { data: media }] = await Promise.all([
    supabase.from('card_content').select('data').eq('card_id', card.id).maybeSingle(),
    supabase.from('media').select('*').eq('card_id', card.id).order('sort_order', { ascending: true }),
  ])

  const parsed = parseContent(content?.data)
  if (!parsed) return null

  return { card, content: parsed, media: media ?? [] }
})
