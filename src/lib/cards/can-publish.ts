import { graduationSchema, type GraduationContent } from '@/lib/templates/graduation/schema'
import { MAX_IMAGES_PER_CARD, MAX_VIDEOS_PER_CARD, MAX_VIDEO_BYTES } from '@/lib/media/limits'
import type { MediaRow } from '@/lib/supabase/database.types'

/**
 * Reasons a card cannot be published yet. Shared by the editor (to explain the
 * disabled button) and by /api/checkout (to refuse opening a payment).
 */
export function publishBlockers(content: GraduationContent, media: MediaRow[]): string[] {
  const blockers: string[] = []

  const parsed = graduationSchema.safeParse(content)
  if (!parsed.success) {
    blockers.push('Faltan datos por completar en el formulario.')
  }

  const ids = new Set(media.map((item) => item.id))
  const images = [content.coverPhoto, ...content.gallery].filter((id): id is string => Boolean(id) && ids.has(id))
  if (images.length === 0) blockers.push('Añade al menos una foto.')

  if (images.length > MAX_IMAGES_PER_CARD) blockers.push(`Usa como máximo ${MAX_IMAGES_PER_CARD} fotos.`)

  const videos = media.filter((item) => item.kind === 'video')
  if (videos.length > MAX_VIDEOS_PER_CARD) blockers.push(`Usa como máximo ${MAX_VIDEOS_PER_CARD} video.`)
  if (videos.some((video) => (video.bytes ?? 0) > MAX_VIDEO_BYTES)) blockers.push('El video supera 30 MB.')

  return blockers
}
