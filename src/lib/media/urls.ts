import type { MediaRow } from '@/lib/supabase/database.types'
import { mediaUrl } from './url'

/**
 * Resolves the ids stored in card content to public URLs. Shared by the public
 * page, the ready page and the editor preview so the three can never drift.
 */
export function resolveMediaUrls(media: MediaRow[]) {
  const byId = new Map(media.map((item) => [item.id, item]))

  return {
    urlOf(id: string): string | null {
      const item = byId.get(id)
      return item ? mediaUrl(item.object_key) : null
    },
    /** Order preserved, holes dropped: a deleted photo never leaves a blank slide. */
    urlsOf(ids: string[]): string[] {
      return ids.map((id) => {
        const item = byId.get(id)
        return item ? mediaUrl(item.object_key) : null
      }).filter((url): url is string => Boolean(url))
    },
  }
}
