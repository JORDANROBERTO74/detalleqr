import type { TemplateDefinition } from '@/lib/templates'

/**
 * Drafts may be incomplete; a published card is live behind a printed QR and
 * must stay valid, otherwise the public page would start returning 404.
 * The schema comes from the card's own template, never from a fixed import.
 */
export function parseCardContentForSave(template: TemplateDefinition, data: unknown, published: boolean) {
  return published ? template.schema.safeParse(data) : template.partialSchema.safeParse(data)
}
