'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/lib/supabase/server'
import type { Json } from '@/lib/supabase/database.types'
import { generateCardSlug } from '@/lib/cards/slug'
import { fieldErrors } from '@/lib/auth/schemas'
import { rateLimitAsync } from '@/lib/auth/rate-limit'
import { DEFAULT_TEMPLATE, getTemplate, isTemplateSlug } from '@/lib/templates'
import { parseCardContentForSave } from './validation'
import { MAX_DRAFT_CARDS } from '@/lib/media/limits'

const HOUR = 3_600_000

export type ActionState = {
  ok?: true
  error?: string
  fieldErrors?: Record<string, string>
  savedAt?: string
}

export async function createCardAction(input?: { templateSlug?: string }): Promise<ActionState> {
  const { supabase, user } = await requireUser()

  const requested = input?.templateSlug
  if (requested !== undefined && !isTemplateSlug(requested)) {
    return { error: 'Elige una plantilla válida.' }
  }
  const templateSlug = requested ?? DEFAULT_TEMPLATE

  const limit = await rateLimitAsync(`create-card:${user.id}`, { limit: 10, windowMs: HOUR })
  if (!limit.ok) return { error: 'Demasiadas cartas creadas. Inténtalo más tarde.' }

  const { count } = await supabase
    .from('cards')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('status', 'draft')

  if ((count ?? 0) >= MAX_DRAFT_CARDS) {
    return { error: `Puedes tener ${MAX_DRAFT_CARDS} borradores a la vez. Publica o elimina uno.` }
  }

  const { data: card, error } = await supabase
    .from('cards')
    .insert({
      user_id: user.id,
      template_slug: templateSlug,
      slug: generateCardSlug(),
      status: 'draft',
    })
    .select('id')
    .single()

  if (error || !card) return { error: 'No pudimos crear la carta. Inténtalo de nuevo.' }

  await supabase.from('card_content').insert({ card_id: card.id, data: {} })

  revalidatePath('/admin')
  redirect(`/admin/cards/${card.id}`)
}

export async function saveCardAction(input: { cardId: string; data: unknown }): Promise<ActionState> {
  const { supabase, user } = await requireUser()

  const { data: card } = await supabase
    .from('cards')
    .select('id, status, template_slug')
    .eq('id', input.cardId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (!card) return { error: 'No encontramos esa carta.' }

  const template = getTemplate(card.template_slug)
  if (!template) return { error: 'Esta carta usa una plantilla que ya no existe.' }

  // A published card is live behind a printed QR: saving invalid content would
  // take it offline. Drafts may be saved incomplete.
  const parsed = parseCardContentForSave(template, input.data, card.status === 'published')

  if (!parsed.success) {
    return {
      error:
        card.status === 'published'
          ? 'Completa los campos marcados para mantener tu carta publicada.'
          : 'Revisa los campos marcados.',
      fieldErrors: fieldErrors(parsed.error),
    }
  }

  const { error } = await supabase
    .from('card_content')
    .upsert({ card_id: card.id, data: parsed.data as Json }, { onConflict: 'card_id' })

  if (error) return { error: 'No pudimos guardar los cambios.' }

  return { ok: true as const, savedAt: new Date().toISOString() }
}

export async function deleteCardAction(cardId: string): Promise<ActionState> {
  const { supabase, user } = await requireUser()

  const { data: card } = await supabase
    .from('cards')
    .select('id, paid_at, status')
    .eq('id', cardId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (!card) return { error: 'No encontramos esa carta.' }
  if (card.paid_at) return { error: 'Una carta publicada no se puede eliminar. Despublícala primero.' }

  const { data: media } = await supabase.from('media').select('object_key').eq('card_id', card.id)
  if (media && media.length > 0) {
    const { error: storageError } = await supabase.storage.from('cards').remove(media.map((item) => item.object_key))
    if (storageError) return { error: 'No pudimos borrar los archivos de la carta. Inténtalo de nuevo.' }
  }

  const { error } = await supabase.from('cards').delete().eq('id', card.id).eq('user_id', user.id)
  if (error) return { error: 'No pudimos eliminar la carta.' }

  revalidatePath('/admin')
  redirect('/admin')
}

export async function unpublishCardAction(cardId: string): Promise<ActionState> {
  const { supabase, user } = await requireUser()

  const { error } = await supabase
    .from('cards')
    .update({ status: 'draft' })
    .eq('id', cardId)
    .eq('user_id', user.id)

  if (error) return { error: 'No pudimos despublicar la carta.' }

  revalidatePath('/admin')
  revalidatePath(`/admin/cards/${cardId}`)
  return { ok: true as const }
}
