import type { TemplateField } from '../types'

/**
 * Labels are Spanish and deliberately different from the graduation copy: the
 * same editor serves both, so the vocabulary is what tells a user they are
 * filling a birthday and not a graduation.
 */
export const birthdayFields: TemplateField[] = [
  {
    name: 'name',
    label: 'Para quién es',
    kind: 'text',
    placeholder: 'Mamá',
    maxLength: 80,
    required: true,
  },
  {
    name: 'birthDate',
    label: 'Fecha de nacimiento',
    kind: 'date',
    help: 'Opcional. Con la fecha, la cuenta atrás se calcula sola.',
  },
  {
    name: 'ageTurning',
    label: '¿Qué número cumples?',
    kind: 'number',
    placeholder: '30',
    help: 'Opcional. Decide cuántas velas tiene el pastel.',
  },
  {
    name: 'tagline',
    label: 'Una línea',
    kind: 'text',
    placeholder: 'Otro año, otra vuelta al sol.',
    help: 'Aparece justo debajo del nombre.',
    maxLength: 140,
  },
  {
    name: 'message',
    label: 'Tu mensaje',
    kind: 'textarea',
    placeholder: 'Escribe lo que le dirías si estuviera delante…',
    help: 'Hasta 1200 caracteres.',
    maxLength: 1200,
    required: true,
    rows: 8,
  },
  {
    name: 'signature',
    label: 'De parte de',
    kind: 'text',
    placeholder: 'Tu familia',
    maxLength: 60,
  },
]
