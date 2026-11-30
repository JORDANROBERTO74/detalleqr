import type { GraduationContent } from './schema'

export type GraduationTextField = Exclude<
  keyof GraduationContent,
  'coverPhoto' | 'gallery' | 'video' | 'graduationYear' | 'graduationDate'
>

export type GraduationField = {
  name: GraduationTextField | 'graduationYear' | 'graduationDate'
  label: string
  kind: 'text' | 'textarea' | 'number' | 'date'
  placeholder?: string
  help?: string
  maxLength?: number
  required?: boolean
  rows?: number
}

/** Form metadata for the template. Labels are Spanish; identifiers stay English. */
export const graduationFields: GraduationField[] = [
  {
    name: 'name',
    label: 'Nombre del graduado',
    kind: 'text',
    placeholder: 'María Fernanda Rojas',
    maxLength: 80,
    required: true,
  },
  {
    name: 'degree',
    label: 'Carrera o título',
    kind: 'text',
    placeholder: 'Licenciatura en Arquitectura',
    maxLength: 80,
    required: true,
  },
  {
    name: 'university',
    label: 'Universidad',
    kind: 'text',
    placeholder: 'Universidad Mayor de San Simón',
    maxLength: 80,
  },
  {
    name: 'graduationYear',
    label: 'Año de graduación',
    kind: 'number',
    placeholder: '2026',
    required: true,
  },
  {
    name: 'graduationDate',
    label: 'Fecha de graduación',
    kind: 'date',
    help: 'Opcional. Activa la cuenta desde el día de la ceremonia.',
  },
  {
    name: 'tagline',
    label: 'Frase corta',
    kind: 'text',
    placeholder: 'Lo logramos.',
    help: 'Aparece justo debajo del nombre.',
    maxLength: 140,
  },
  {
    name: 'message',
    label: 'Dedicatoria',
    kind: 'textarea',
    placeholder: 'Escribe lo que sientes al verla terminar esta etapa…',
    help: 'Hasta 1200 caracteres.',
    maxLength: 1200,
    required: true,
    rows: 8,
  },
  {
    name: 'signature',
    label: 'Firma',
    kind: 'text',
    placeholder: 'Con todo mi amor, tu familia',
    maxLength: 60,
  },
]
