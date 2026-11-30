import { z } from 'zod'
import type { TemplateDefinition } from '@/lib/templates'
import { MAX_IMAGES_PER_CARD, MAX_VIDEOS_PER_CARD, MAX_VIDEO_BYTES } from '@/lib/media/limits'
import type { MediaRow } from '@/lib/supabase/database.types'

/** The part of a template the publish gate needs: works server-side and in the browser. */
export type PublishTemplate = Pick<TemplateDefinition, 'supportsVideo'> & { schema: z.ZodType }

/**
 * Reasons a card cannot be published yet. Shared by the editor (to explain the
 * disabled button) and by /api/checkout (to refuse opening a payment).
 */
export function publishBlockers(input: {
  template: PublishTemplate
  content: Record<string, unknown>
  media: MediaRow[]
}): string[] {
  const { template, content, media } = input
  const blockers: string[] = []

  const parsed = template.schema.safeParse(content)
  if (!parsed.success) {
    blockers.push('Faltan datos por completar en el formulario.')
  }

  const ids = new Set(media.map((item) => item.id))
  const coverPhoto = typeof content.coverPhoto === 'string' ? content.coverPhoto : ''
  const gallery = Array.isArray(content.gallery) ? (content.gallery as string[]) : []
  const images = [coverPhoto, ...gallery].filter((id): id is string => Boolean(id) && ids.has(id))
  if (images.length === 0) blockers.push('Añade al menos una foto.')

  if (images.length > MAX_IMAGES_PER_CARD) blockers.push(`Usa como máximo ${MAX_IMAGES_PER_CARD} fotos.`)

  if (template.supportsVideo) {
    const videos = media.filter((item) => item.kind === 'video')
    if (videos.length > MAX_VIDEOS_PER_CARD) blockers.push(`Usa como máximo ${MAX_VIDEOS_PER_CARD} video.`)
    if (videos.some((video) => (video.bytes ?? 0) > MAX_VIDEO_BYTES)) blockers.push('El video supera 30 MB.')
  }

  return blockers
}
