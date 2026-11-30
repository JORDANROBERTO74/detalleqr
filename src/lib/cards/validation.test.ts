import { describe, expect, it } from 'vitest'
import { parseCardContentForSave } from './validation'
import { birthdayTemplate } from '@/lib/templates/birthday/template'
import { graduationTemplate } from '@/lib/templates/graduation/template'

const complete = {
  name: 'María',
  degree: 'Arquitectura',
  university: 'UMSS',
  graduationYear: 2026,
  graduationDate: '',
  tagline: 'Lo logramos',
  message: 'Un mensaje',
  signature: 'Tu familia',
  coverPhoto: 'img-1',
  gallery: [],
  video: '',
}

const birthdayContent = {
  name: 'Mamá',
  birthDate: '1968-03-21',
  tagline: 'Otro año',
  message: 'Un mensaje',
  signature: 'Tus hijos',
  coverPhoto: 'img-1',
  gallery: [],
}

describe('parseCardContentForSave', () => {
  it('lets a draft be saved empty', () => {
    expect(parseCardContentForSave(graduationTemplate, {}, false).success).toBe(true)
  })

  it('rejects an incomplete payload for a published card', () => {
    expect(parseCardContentForSave(graduationTemplate, { name: '' }, true).success).toBe(false)
    expect(parseCardContentForSave(graduationTemplate, { ...complete, message: '' }, true).success).toBe(false)
  })

  it('accepts a complete payload for a published card', () => {
    expect(parseCardContentForSave(graduationTemplate, complete, true).success).toBe(true)
  })

  it('validates with the schema of the card template, not a fixed one', () => {
    // Under graduation, a birthday payload is rejected: it has no `degree` and no
    // `graduationYear`, and lib/graduation/schema.ts requires both.
    expect(parseCardContentForSave(birthdayTemplate, birthdayContent, true).success).toBe(true)
    expect(parseCardContentForSave(graduationTemplate, birthdayContent, true).success).toBe(false)
    expect(parseCardContentForSave(graduationTemplate, complete, true).success).toBe(true)
  })
})
