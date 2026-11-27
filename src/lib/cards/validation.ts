import { graduationSchema } from '@/lib/templates/graduation/schema'

/**
 * Drafts may be incomplete; a published card is live behind a printed QR and
 * must stay valid, otherwise the public page would start returning 404.
 */
export function parseCardContentForSave(data: unknown, published: boolean) {
  return published ? graduationSchema.safeParse(data) : graduationSchema.partial().safeParse(data)
}
