'use client'

import { Sheet } from '@/components/ui/sheet'
import { resolveMediaUrls } from '@/lib/media/urls'
import type { MediaRow } from '@/lib/supabase/database.types'
import { PREVIEW_CARDS } from './preview-registry'

export function PreviewSheet({
  open,
  onClose,
  templateSlug,
  content,
  media,
}: {
  open: boolean
  onClose: () => void
  templateSlug: string
  content: Record<string, unknown>
  media: MediaRow[]
}) {
  const urls = resolveMediaUrls(media)
  const Card = PREVIEW_CARDS[templateSlug]
  const coverPhoto = typeof content.coverPhoto === 'string' ? content.coverPhoto : ''
  const gallery = Array.isArray(content.gallery) ? (content.gallery as string[]) : []
  const video = typeof content.video === 'string' ? content.video : ''

  return (
    <Sheet open={open} onClose={onClose} title="Vista previa" eyebrow="Así la verá quien escanee el QR">
      <div className="h-[calc(100dvh-9rem)] w-full overflow-hidden rounded-lg border border-border">
        {Card ? (
          <Card
            content={content}
            coverPhotoUrl={urls.urlOf(coverPhoto)}
            galleryUrls={urls.urlsOf(gallery)}
            videoUrl={urls.urlOf(video)}
          />
        ) : null}
      </div>
    </Sheet>
  )
}
