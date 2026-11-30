import { describe, expect, it } from 'vitest'
import { publishBlockers } from './can-publish'
import { graduationTemplate } from '@/lib/templates/graduation/template'
import { birthdayTemplate } from '@/lib/templates/birthday/template'
import { MAX_MESSAGE_LENGTH } from '@/lib/templates/graduation/schema'
import type { MediaRow } from '@/lib/supabase/database.types'

const validContent = {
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

const image: MediaRow = {
  id: 'img-1',
  card_id: 'card',
  kind: 'image',
  object_key: 'cards/card/img-1.jpg',
  width: 1200,
  height: 1600,
  bytes: 400_000,
  sort_order: 0,
  created_at: new Date().toISOString(),
}

const video: MediaRow = {
  id: 'vid-1',
  card_id: 'card',
  kind: 'video',
  object_key: 'cards/card/vid-1.mp4',
  width: 1280,
  height: 720,
  bytes: 40 * 1024 * 1024,
  sort_order: 1,
  created_at: new Date().toISOString(),
}

const graduationInput = (content: Record<string, unknown>, media: MediaRow[]) => ({
  template: graduationTemplate,
  content,
  media,
})

describe('publishBlockers', () => {
  it('accepts a complete card with a cover photo', () => {
    expect(publishBlockers(graduationInput(validContent, [image]))).toEqual([])
  })

  it('requires at least one image', () => {
    expect(publishBlockers(graduationInput({ ...validContent, coverPhoto: '' }, []))[0]).toContain('foto')
  })

  it('rejects incomplete content', () => {
    expect(publishBlockers(graduationInput({ ...validContent, name: '' }, [image]))[0]).toContain('Faltan datos')
  })

  it('rejects a message over the limit', () => {
    const long = 'a'.repeat(MAX_MESSAGE_LENGTH + 1)
    expect(publishBlockers(graduationInput({ ...validContent, message: long }, [image]))[0]).toContain('Faltan datos')
  })

  it('ignores media ids that do not belong to the card', () => {
    expect(publishBlockers(graduationInput({ ...validContent, coverPhoto: 'other' }, [image]))[0]).toContain('foto')
  })

  it('reports an oversized video for a template that supports one', () => {
    const blockers = publishBlockers(graduationInput(validContent, [image, video]))
    expect(blockers.some((blocker) => blocker.includes('30 MB'))).toBe(true)
  })
})

describe('publishBlockers per template', () => {
  const birthdayContent = {
    name: 'Mamá',
    birthDate: '1968-03-21',
    tagline: 'Otro año',
    message: 'Un mensaje',
    signature: 'Tus hijos',
    coverPhoto: 'img-1',
    gallery: [],
  }

  it('validates a birthday card with the birthday schema', () => {
    expect(publishBlockers({ template: birthdayTemplate, content: birthdayContent, media: [image] })).toEqual([])
  })

  it('rejects content missing a field the birthday schema requires', () => {
    // `message` is required by both templates; graduation-only fields are ignored,
    // so the missing required field is what proves the birthday schema ran.
    const withoutMessage = { ...birthdayContent, message: undefined }
    const blockers = publishBlockers({ template: birthdayTemplate, content: withoutMessage, media: [image] })
    expect(blockers[0]).toContain('Faltan datos')
  })

  it('does not report video limits for a template that has no video', () => {
    const blockers = publishBlockers({ template: birthdayTemplate, content: birthdayContent, media: [image, video] })
    expect(blockers.some((blocker) => blocker.toLowerCase().includes('video'))).toBe(false)
  })
})
