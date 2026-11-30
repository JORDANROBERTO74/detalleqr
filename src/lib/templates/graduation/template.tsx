import type { TemplateSlug } from '@/lib/supabase/database.types'
import type { TemplateCardProps, TemplateDefinition, TemplateField } from '../types'
import { GraduationCard } from './card'
import { graduationFields } from './fields'
import { emptyGraduationContent, graduationSchema, type GraduationContent } from './schema'

/**
 * Wraps the existing graduation schema, fields and card so the editor, the
 * public page and the data layer can dispatch on `cards.template_slug`.
 * The files stay where they were; this is the registration only.
 */
export const graduationTemplate: TemplateDefinition<typeof graduationSchema> = {
  slug: 'graduation' as const satisfies TemplateSlug,
  name: 'Graduación',
  description: 'Fotos, dedicatoria y un video para celebrar el título.',
  schema: graduationSchema,
  partialSchema: graduationSchema.partial(),
  emptyContent: emptyGraduationContent,
  fields: graduationFields as TemplateField[],
  supportsVideo: true,
  metadata: (content: GraduationContent) => ({
    title: `${content.name} · Graduación ${content.graduationYear}`,
    description: content.tagline || 'Una carta con recuerdos de graduación.',
    coverPhotoId: content.coverPhoto,
  }),
  Card: (props: TemplateCardProps) => <GraduationCard {...props} content={props.content as GraduationContent} />,
}
