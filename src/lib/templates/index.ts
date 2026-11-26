import { emptyGraduationContent, graduationSchema, type GraduationContent } from './graduation/schema'

export type TemplateDefinition = {
  slug: string
  name: string
  description: string
  schema: typeof graduationSchema
  emptyContent: GraduationContent
}

export const templates = {
  graduation: {
    slug: 'graduation',
    name: 'Graduación',
    description: 'Fotos, dedicatoria y un video para celebrar el título.',
    schema: graduationSchema,
    emptyContent: emptyGraduationContent,
  },
} satisfies Record<string, TemplateDefinition>

export type TemplateSlug = keyof typeof templates

export const DEFAULT_TEMPLATE: TemplateSlug = 'graduation'

export function getTemplate(slug: string): TemplateDefinition | null {
  return Object.hasOwn(templates, slug) ? templates[slug as TemplateSlug] : null
}
