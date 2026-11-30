import type { ReactElement } from 'react'
import type { z } from 'zod'
import type { MediaRow, TemplateSlug } from '@/lib/supabase/database.types'

/** Form metadata for one editable slot; `name` is a key of the template's content. */
export type TemplateField = {
  name: string
  label: string
  kind: 'text' | 'textarea' | 'number' | 'date'
  placeholder?: string
  help?: string
  maxLength?: number
  required?: boolean
  rows?: number
}

/**
 * Props every presentational card receives. Media arrives already resolved to
 * URLs so the same component serves the editor, the ready page and /c/[slug];
 * `content` crosses the registry boundary untyped and each template narrows it.
 */
export type TemplateCardProps = {
  content: Record<string, unknown>
  coverPhotoUrl?: string | null
  galleryUrls?: string[]
  videoUrl?: string | null
  className?: string
  /** Public cards link back to the product; in-app previews stay silent. */
  showBrand?: boolean
}

export type TemplateMetadata = {
  title: string
  description: string
  /** Media id used as the Open Graph image; empty when the card has no cover. */
  coverPhotoId: string
}

export type TemplateDefinition<TSchema extends z.ZodType = z.ZodType> = {
  slug: TemplateSlug
  /** Spanish label shown in the editor, the list and Checkout. */
  name: string
  description: string
  schema: TSchema
  partialSchema: z.ZodType
  emptyContent: z.infer<TSchema>
  fields: TemplateField[]
  /** Whether the editor offers a video slot and publish checks its limits. */
  supportsVideo: boolean
  metadata: (content: z.infer<TSchema>, media: MediaRow[]) => TemplateMetadata
  Card: (props: TemplateCardProps) => ReactElement
}
