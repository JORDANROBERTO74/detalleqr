import { describe, expect, it } from 'vitest'
import { templateDemos, templates } from './index'
import type { TemplateSlug } from '@/lib/supabase/database.types'

/**
 * The landing page and every /templates/<slug> demo render these objects
 * directly. If a schema gains a required field and a demo is not updated, the
 * preview silently shows invalid content, so each demo must parse.
 */
describe('template demos', () => {
  it('covers every registered template', () => {
    expect(Object.keys(templateDemos).sort()).toEqual(Object.keys(templates).sort())
  })

  for (const slug of Object.keys(templates) as TemplateSlug[]) {
    it(`validates the ${slug} demo against its own schema`, () => {
      const parsed = templates[slug].schema.safeParse(templateDemos[slug])
      if (!parsed.success) {
        throw new Error(`${slug} demo is invalid: ${parsed.error.message}`)
      }
      expect(parsed.success).toBe(true)
    })

    it(`gives the ${slug} demo a cover-less, photo-free baseline`, () => {
      // Previews must render without media URLs: no broken <Image> in the hero.
      expect(templateDemos[slug].coverPhoto).toBe('')
      expect(templateDemos[slug].gallery).toEqual([])
    })
  }
})
