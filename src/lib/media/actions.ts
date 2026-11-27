'use server'

import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { MAX_IMAGES_PER_CARD, MAX_VIDEOS_PER_CARD, validateMedia } from './limits'
import type { MediaRow } from '@/lib/supabase/database.types'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Bucket-relative path: {card_id}/{media_id}.{ext} */
function expectedKey(cardId: string, mediaId: string, objectKey: string) {
  return objectKey.startsWith(`${cardId}/${mediaId}.`) && UUID_RE.test(mediaId)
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

  // Never trust the client's size or MIME: read the object the bucket stored.
  const admin = createAdminClient()
  const { data: objects, error: listError } = await admin.storage.from('cards').list(card.id)
  if (listError) return { error: 'No pudimos verificar el archivo.' }

  const uploaded = objects?.find((object) => object.name.startsWith(`${input.mediaId}.`))
  if (!uploaded) {
    await admin.storage.from('cards').remove([input.objectKey])
    return { error: 'No encontramos el archivo subido. Inténtalo de nuevo.' }
  }

  const size = Number(uploaded.metadata?.size ?? 0)
  const mime = String(uploaded.metadata?.mimetype ?? '')
  const invalid = validateMedia(input.kind, mime, size)
  if (invalid) {
    await admin.storage.from('cards').remove([input.objectKey])
    return { error: invalid }
  }

  const { data: existing } = await supabase.from('media').select('kind').eq('card_id', card.id)
  const images = existing?.filter((item) => item.kind === 'image').length ?? 0
  const videos = existing?.filter((item) => item.kind === 'video').length ?? 0

  if (input.kind === 'image' && images >= MAX_IMAGES_PER_CARD) {
    await admin.storage.from('cards').remove([input.objectKey])
    return { error: `Ya tienes ${MAX_IMAGES_PER_CARD} fotos en esta carta.` }
  }
  if (input.kind === 'video' && videos >= MAX_VIDEOS_PER_CARD) {
    await admin.storage.from('cards').remove([input.objectKey])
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
      bytes: size,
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

  const { error: storageError } = await supabase.storage.from('cards').remove([media.object_key])
  if (storageError) return { error: 'No pudimos borrar el archivo. Inténtalo de nuevo.' }

  const { error } = await supabase.from('media').delete().eq('id', media.id)
  if (error) return { error: 'No pudimos eliminar el archivo.' }

  revalidatePath(`/admin/cards/${media.card_id}`)
  return { ok: true }
}
