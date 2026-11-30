import type { TemplateSlug } from '@/lib/supabase/database.types'
import { birthdayDemo } from './birthday/demo'
import { birthdayTemplate } from './birthday/template'
import { graduationDemo } from './graduation/demo'
import { graduationTemplate } from './graduation/template'
import type { TemplateDefinition } from './types'

export type { TemplateDefinition, TemplateField, TemplateCardProps, TemplateMetadata } from './types'

/**
 * Every template the app can render. Adding one means a new folder with a
 * `template.ts`, an entry here and a migration widening
 * `cards_template_slug_check`; `index.test.ts` keeps the three in step.
 */
export const templates = {
  graduation: graduationTemplate,
  birthday: birthdayTemplate,
} satisfies Record<TemplateSlug, TemplateDefinition>

/** Used for cards created without an explicit choice, and as the read fallback. */
export const DEFAULT_TEMPLATE: TemplateSlug = 'graduation'

export function isTemplateSlug(value: unknown): value is TemplateSlug {
  return typeof value === 'string' && Object.hasOwn(templates, value)
}

/** Null when the slug is not registered; callers that read rows use the fallback below. */
export function getTemplate(slug: string): TemplateDefinition | null {
  return isTemplateSlug(slug) ? templates[slug] : null
}

/**
 * A row can carry a slug this build does not know (an old deployment, a hand
 * edited row): render it with the default template instead of 404-ing a card
 * that is already printed behind a QR.
 */
export function getTemplateOrDefault(slug: string): TemplateDefinition {
  const template = getTemplate(slug)
  if (template) return template
  console.warn(`[templates] unknown template slug "${slug}", falling back to "${DEFAULT_TEMPLATE}"`)
  return templates[DEFAULT_TEMPLATE]
}

/** Server-safe list for the picker: no functions cross the RSC boundary. */
export function listTemplates(): { slug: TemplateSlug; name: string; description: string; supportsVideo: boolean }[] {
  return (Object.keys(templates) as TemplateSlug[]).map((slug) => ({
    slug,
    name: templates[slug].name,
    description: templates[slug].description,
    supportsVideo: templates[slug].supportsVideo,
  }))
}

/**
 * Sample content used by the landing page and each /templates/<slug> demo.
 * `demo.test.ts` asserts every entry parses with its own template schema, so a
 * schema change can never leave a preview showing invalid data.
 */
export const templateDemos: Record<TemplateSlug, Record<string, unknown>> = {
  graduation: graduationDemo,
  birthday: birthdayDemo,
}
