import { z } from 'zod'

export const MAX_GALLERY_PHOTOS = 6
export const MAX_MESSAGE_LENGTH = 1200

export const graduationSchema = z.object({
  name: z.string().trim().min(1, 'Escribe el nombre del graduado.').max(80),
  degree: z.string().trim().min(1, 'Escribe la carrera o el título.').max(80),
  university: z.string().trim().max(80).default(''),
  graduationYear: z.coerce
    .number()
    .int()
    .min(1950, 'Usa un año válido.')
    .max(2100, 'Usa un año válido.'),
  graduationDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Usa una fecha válida.')
    .or(z.literal(''))
    .default(''),
  tagline: z.string().trim().max(140, 'La frase puede tener hasta 140 caracteres.').default(''),
  message: z
    .string()
    .trim()
    .min(1, 'Escribe una dedicatoria.')
    .max(MAX_MESSAGE_LENGTH, 'La dedicatoria puede tener hasta 1200 caracteres.'),
  signature: z.string().trim().max(60, 'La firma puede tener hasta 60 caracteres.').default(''),
  coverPhoto: z.string().max(300).default(''),
  gallery: z.array(z.string().max(300)).max(MAX_GALLERY_PHOTOS).default([]),
  video: z.string().max(300).default(''),
})

export type GraduationContent = z.infer<typeof graduationSchema>

export const emptyGraduationContent: GraduationContent = {
  name: '',
  degree: '',
  university: '',
  graduationYear: new Date().getFullYear(),
  graduationDate: '',
  tagline: '',
  message: '',
  signature: '',
  coverPhoto: '',
  gallery: [],
  video: '',
}
