'use client'

import type { TemplateSlug } from '@/lib/supabase/database.types'
import type { TemplateField } from '@/lib/templates/types'
import type { z } from 'zod'
import { birthdayTemplate } from '@/lib/templates/birthday/template'
import { graduationTemplate } from '@/lib/templates/graduation/template'

/**
 * The editor runs in the browser, so it resolves the template's runtime pieces
 * from this small client-side registry instead of receiving a zod schema (which
 * holds functions and cannot cross the RSC boundary). Importing the template
 * modules here is the same pattern `login-view.tsx` uses for `loginSchema`.
 */
export type EditorTemplate = {
  name: string
  fields: TemplateField[]
  schema: z.ZodType
  supportsVideo: boolean
}

export const EDITOR_TEMPLATES: Record<TemplateSlug, EditorTemplate> = {
  graduation: {
    name: graduationTemplate.name,
    fields: graduationTemplate.fields,
    schema: graduationTemplate.schema,
    supportsVideo: graduationTemplate.supportsVideo,
  },
  birthday: {
    name: birthdayTemplate.name,
    fields: birthdayTemplate.fields,
    schema: birthdayTemplate.schema,
    supportsVideo: birthdayTemplate.supportsVideo,
  },
}
