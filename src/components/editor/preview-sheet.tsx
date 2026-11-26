'use client'

import { Sheet } from '@/components/ui/sheet'
import { GraduationCard } from '@/lib/templates/graduation/card'
import { mediaUrl } from '@/lib/media/url'
import type { MediaRow } from '@/lib/supabase/database.types'
import type { GraduationContent } from '@/lib/templates/graduation/schema'

export function PreviewSheet({
  open,
  onClose,
  content,
  media,
}: {
  open: boolean
  onClose: () => void
  content: GraduationContent
  media: MediaRow[]
}) {
  const byId = new Map(media.map((item) => [item.id, item]))
  const urlOf = (id: string) => {
    const item = byId.get(id)
    return item ? mediaUrl(item.object_key) : null
  }

  return (
    <Sheet open={open} onClose={onClose} title="Vista previa" eyebrow="Así la verá quien escanee el QR">
      <GraduationCard
        content={content}
        coverPhotoUrl={urlOf(content.coverPhoto)}
        galleryUrls={content.gallery.map(urlOf).filter((url): url is string => Boolean(url))}
        videoUrl={urlOf(content.video)}
      />
    </Sheet>
  )
}
