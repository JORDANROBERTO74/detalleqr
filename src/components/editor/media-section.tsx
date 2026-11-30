'use client'

import { Star, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { MediaUploader } from './media-uploader'
import { mediaUrl } from '@/lib/media/url'
import type { MediaRow } from '@/lib/supabase/database.types'

type Props = {
  cardId: string
  content: Record<string, unknown>
  media: MediaRow[]
  /** Video is per-template: birthdays have none, so the block is not offered. */
  supportsVideo: boolean
  disabled?: boolean
  onUploaded: (media: MediaRow) => void
  onBusyChange?: (busy: boolean) => void
  onRemove: (media: MediaRow) => void
  onSetCover: (mediaId: string) => void
}

export function MediaSection({
  cardId,
  content,
  media,
  supportsVideo,
  disabled,
  onUploaded,
  onBusyChange,
  onRemove,
  onSetCover,
}: Props) {
  const coverPhoto = typeof content.coverPhoto === 'string' ? content.coverPhoto : ''
  const images = media.filter((item) => item.kind === 'image')
  const video = media.find((item) => item.kind === 'video')
  const cover = images.find((item) => item.id === coverPhoto)
  const gallery = images.filter((item) => item.id !== coverPhoto)

  return (
    <div className="flex flex-col gap-6">
      <section>
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-semibold">Fotos</h2>
          <span className="text-xs text-muted-foreground">{images.length} de 7</span>
        </div>

        {cover ? (
          <div className="relative mb-3 aspect-[4/5] overflow-hidden rounded-lg bg-muted">
            <Image
              src={mediaUrl(cover.object_key)}
              alt="Foto de portada"
              fill
              sizes="(max-width: 1024px) 100vw, 480px"
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => onRemove(cover)}
              className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-lg bg-card/90 text-destructive shadow-sm"
              aria-label="Eliminar la foto de portada"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ) : null}

        {gallery.length > 0 ? (
          <ul role="list" className="mb-3 grid grid-cols-3 gap-2">
            {gallery.map((item) => (
              <li key={item.id} className="group relative aspect-square overflow-hidden rounded-lg bg-muted">
                <Image src={mediaUrl(item.object_key)} alt="" fill sizes="(max-width: 640px) 30vw, 150px" className="object-cover" />
                <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-foreground/60 p-1">
                  <button
                    type="button"
                    onClick={() => onSetCover(item.id)}
                    className="flex size-7 items-center justify-center rounded-md bg-card/90 text-foreground"
                    aria-label="Usar como portada"
                  >
                    <Star className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(item)}
                    className="flex size-7 items-center justify-center rounded-md bg-card/90 text-destructive"
                    aria-label="Eliminar foto"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        {images.length < 7 ? (
          <MediaUploader
            cardId={cardId}
            kind="image"
            disabled={disabled}
            onUploaded={onUploaded}
            onBusyChange={onBusyChange}
          />
        ) : null}
      </section>

      {supportsVideo ? (
        <section>
          <h2 className="mb-2 text-sm font-semibold">Video</h2>
          {video ? (
            <div className="overflow-hidden rounded-lg border border-border bg-card">
              <video src={mediaUrl(video.object_key)} controls playsInline preload="metadata" className="aspect-video w-full" />
              <div className="flex justify-end p-2">
                <button
                  type="button"
                  onClick={() => onRemove(video)}
                  className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold text-destructive transition hover:bg-muted"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Eliminar video
                </button>
              </div>
            </div>
          ) : (
            <MediaUploader
              cardId={cardId}
              kind="video"
              disabled={disabled}
              onUploaded={onUploaded}
              onBusyChange={onBusyChange}
            />
          )}
        </section>
      ) : null}
    </div>
  )
}
