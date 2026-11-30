import { z } from 'zod'

export const MAX_BIRTHDAY_PHOTOS = 6
export const MAX_BIRTHDAY_MESSAGE_LENGTH = 1200
/** Older than this is a data entry slip, not a birthday. */
export const MAX_AGE_TRACKED = 130

export const birthdaySchema = z.object({
  name: z.string().trim().min(1, 'Escribe a quién va dirigida.').max(80),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Usa una fecha válida.')
    .or(z.literal(''))
    .default(''),
  /** Optional override: the round number being celebrated this year. */
  ageTurning: z.coerce.number().int().min(1, 'Usa una edad válida.').max(MAX_AGE_TRACKED, 'Usa una edad válida.').optional(),
  tagline: z.string().trim().max(140, 'La frase puede tener hasta 140 caracteres.').default(''),
  message: z
    .string()
    .trim()
    .min(1, 'Escribe un mensaje.')
    .max(MAX_BIRTHDAY_MESSAGE_LENGTH, 'El mensaje puede tener hasta 1200 caracteres.'),
  signature: z.string().trim().max(60, 'La firma puede tener hasta 60 caracteres.').default(''),
  coverPhoto: z.string().max(300).default(''),
  gallery: z.array(z.string().max(300)).max(MAX_BIRTHDAY_PHOTOS).default([]),
})

export type BirthdayContent = z.infer<typeof birthdaySchema>

export const emptyBirthdayContent: BirthdayContent = {
  name: '',
  birthDate: '',
  ageTurning: undefined,
  tagline: '',
  message: '',
  signature: '',
  coverPhoto: '',
  gallery: [],
}
