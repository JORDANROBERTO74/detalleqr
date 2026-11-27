import { describe, expect, it } from 'vitest'
import { parseCardContentForSave } from './validation'

const complete = {
  name: 'María',
  degree: 'Arquitectura',
  university: 'UMSS',
  graduationYear: 2026,
  tagline: 'Lo logramos',
  message: 'Un mensaje',
  signature: 'Tu familia',
  coverPhoto: 'img-1',
  gallery: [],
  video: '',
}

describe('parseCardContentForSave', () => {
  it('lets a draft be saved empty', () => {
    expect(parseCardContentForSave({}, false).success).toBe(true)
  })

  it('rejects an incomplete payload for a published card', () => {
    expect(parseCardContentForSave({ name: '' }, true).success).toBe(false)
    expect(parseCardContentForSave({ ...complete, message: '' }, true).success).toBe(false)
  })

  it('accepts a complete payload for a published card', () => {
    expect(parseCardContentForSave(complete, true).success).toBe(true)
  })
})
