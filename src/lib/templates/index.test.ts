import { describe, expect, it } from 'vitest'
import { DEFAULT_TEMPLATE, getTemplate, getTemplateOrDefault, isTemplateSlug, listTemplates, templates } from './index'
import type { TemplateSlug } from '@/lib/supabase/database.types'

/**
 * The slugs allowed by `cards_template_slug_check` (see
 * supabase/migrations/20261127100300_data_integrity.sql and
 * 20261129100000_template_registry.sql). The database cannot import the
 * registry, so this list is the bridge: keep the two in step.
 */
const SQL_TEMPLATE_SLUGS: TemplateSlug[] = ['graduation', 'birthday']

describe('template registry', () => {
  it('matches the slugs allowed by the database constraint', () => {
    expect(Object.keys(templates).sort()).toEqual([...SQL_TEMPLATE_SLUGS].sort())
  })

  it('accepts known slugs and rejects anything else', () => {
    expect(isTemplateSlug('graduation')).toBe(true)
    expect(isTemplateSlug('birthday')).toBe(true)
    expect(isTemplateSlug('wedding')).toBe(false)
    expect(isTemplateSlug(42)).toBe(false)
    expect(isTemplateSlug(undefined)).toBe(false)
  })

  it('returns the definition for a known slug', () => {
    expect(getTemplate('birthday')?.name).toBe('Cumpleaños')
    expect(getTemplate('nope')).toBeNull()
  })

  it('falls back to the default template instead of failing a read', () => {
    expect(getTemplateOrDefault('nope').slug).toBe(DEFAULT_TEMPLATE)
  })

  it('lists templates without leaking functions to the server boundary', () => {
    const list = listTemplates()
    expect(list.map((entry) => entry.slug).sort()).toEqual([...SQL_TEMPLATE_SLUGS].sort())
    for (const entry of list) {
      expect(typeof entry.name).toBe('string')
      expect(typeof entry.description).toBe('string')
    }
  })
})
