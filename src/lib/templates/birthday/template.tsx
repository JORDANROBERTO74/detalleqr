import type { TemplateSlug } from '@/lib/supabase/database.types'
import type { TemplateCardProps, TemplateDefinition } from '../types'
import { BirthdayCard } from './card'
import { birthdayFields } from './fields'
import { emptyBirthdayContent, birthdaySchema, type BirthdayContent } from './schema'

export const birthdayTemplate: TemplateDefinition<typeof birthdaySchema> = {
  slug: 'birthday' as const satisfies TemplateSlug,
  name: 'Cumpleaños',
  description: 'Un pastel, tus fotos del año y el mensaje que llevas tiempo queriendo escribir.',
  schema: birthdaySchema,
  partialSchema: birthdaySchema.partial(),
  emptyContent: emptyBirthdayContent,
  fields: birthdayFields,
  // A video competes with the deck on a phone; birthdays stay photo-and-words.
  supportsVideo: false,
  metadata: (content: BirthdayContent) => ({
    title: `Cumpleaños de ${content.name}`,
    description: content.tagline || 'Un cumpleaños lleno de recuerdos.',
    coverPhotoId: content.coverPhoto,
  }),
  Card: (props: TemplateCardProps) => <BirthdayCard {...props} content={props.content as BirthdayContent} />,
}
