export const MAX_IMAGES_PER_CARD = 7
export const MAX_VIDEOS_PER_CARD = 1
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const MAX_VIDEO_BYTES = 30 * 1024 * 1024
export const MAX_DRAFT_CARDS = 3

export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const VIDEO_MIME_TYPES = ['video/mp4', 'video/webm'] as const

export type MediaKind = 'image' | 'video'

export function isAllowedMime(kind: MediaKind, mime: string): boolean {
  const allowed: readonly string[] = kind === 'image' ? IMAGE_MIME_TYPES : VIDEO_MIME_TYPES
  return allowed.includes(mime)
}

export function maxBytesFor(kind: MediaKind): number {
  return kind === 'image' ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES
}

export function extensionFor(mime: string): string {
  switch (mime) {
    case 'image/jpeg':
      return 'jpg'
    case 'image/png':
      return 'png'
    case 'image/webp':
      return 'webp'
    case 'video/mp4':
      return 'mp4'
    case 'video/webm':
      return 'webm'
    default:
      return 'bin'
  }
}

export function validateMedia(kind: MediaKind, mime: string, bytes: number): string | null {
  if (!isAllowedMime(kind, mime)) return 'Ese formato no está permitido.'
  if (bytes <= 0) return 'El archivo está vacío.'
  if (bytes > maxBytesFor(kind)) {
    return kind === 'image' ? 'La imagen no puede superar 5 MB.' : 'El video no puede superar 30 MB.'
  }
  return null
}
