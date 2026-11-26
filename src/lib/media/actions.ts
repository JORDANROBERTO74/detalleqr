'use server'

import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/supabase/server'
import { MAX_IMAGES_PER_CARD, MAX_VIDEOS_PER_CARD } from './limits'
import type { MediaRow } from '@/lib/supabase/database.types'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function expectedKey(cardId: string, mediaId: string, objectKey: string) {
  return objectKey.startsWith(`cards/${cardId}/${mediaId}.`) && UUID_RE.test(mediaId)
}

export async function registerMediaAction(input: {
  cardId: string
  mediaId: string
  kind: 'image' | 'video'
  objectKey: string
  width?: number
  height?: number
  bytes: number
}): Promise<{ media?: MediaRow; error?: string }> {
  const { supabase, user } = await requireUser()

  const { data: card } = await supabase
    .from('cards')
    .select('id')
    .eq('id', input.cardId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (!card) return { error: 'No encontramos esa carta.' }
  if (!expectedKey(card.id, input.mediaId, input.objectKey)) return { error: 'Ruta de archivo no válida.' }
  if (input.kind !== 'image' && input.kind !== 'video') return { error: 'Tipo de archivo no válido.' }

  const { data: existing } = await supabase.from('media').select('kind').eq('card_id', card.id)
  const images = existing?.filter((item) => item.kind === 'image').length ?? 0
  const videos = existing?.filter((item) => item.kind === 'video').length ?? 0

  if (input.kind === 'image' && images >= MAX_IMAGES_PER_CARD) {
    return { error: `Ya tienes ${MAX_IMAGES_PER_CARD} fotos en esta carta.` }
  }
  if (input.kind === 'video' && videos >= MAX_VIDEOS_PER_CARD) {
    return { error: 'Esta carta ya tiene un video.' }
  }

  const { data: media, error } = await supabase
    .from('media')
    .insert({
      id: input.mediaId,
      card_id: card.id,
      kind: input.kind,
      object_key: input.objectKey,
      width: input.width ?? null,
      height: input.height ?? null,
      bytes: input.bytes,
    })
    .select('*')
    .single()

  if (error || !media) return { error: 'No pudimos guardar el archivo.' }

  revalidatePath(`/admin/cards/${card.id}`)
  return { media }
}

export async function deleteMediaAction(mediaId: string): Promise<{ ok?: true; error?: string }> {
  const { supabase, user } = await requireUser()

  const { data: media } = await supabase
    .from('media')
    .select('id, object_key, card_id')
    .eq('id', mediaId)
    .maybeSingle()

  if (!media) return { error: 'No encontramos ese archivo.' }

  const { data: card } = await supabase
    .from('cards')
    .select('id')
    .eq('id', media.card_id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (!card) return { error: 'No encontramos ese archivo.' }

  await supabase.storage.from('cards').remove([media.object_key])

  const { error } = await supabase.from('media').delete().eq('id', media.id)
  if (error) return { error: 'No pudimos eliminar el archivo.' }

  revalidatePath(`/admin/cards/${media.card_id}`)
  return { ok: true }
}
