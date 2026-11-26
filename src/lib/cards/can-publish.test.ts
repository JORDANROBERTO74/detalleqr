import { describe, expect, it } from 'vitest'
import { publishBlockers } from './can-publish'
import { MAX_MESSAGE_LENGTH } from '@/lib/templates/graduation/schema'
import type { MediaRow } from '@/lib/supabase/database.types'

const validContent = {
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

describe('publishBlockers', () => {
  it('accepts a complete card with a cover photo', () => {
    expect(publishBlockers(validContent, [image])).toEqual([])
  })

  it('requires at least one image', () => {
    expect(publishBlockers({ ...validContent, coverPhoto: '' }, [])[0]).toContain('foto')
  })

  it('rejects incomplete content', () => {
    expect(publishBlockers({ ...validContent, name: '' }, [image])[0]).toContain('Faltan datos')
  })

  it('rejects a message over the limit', () => {
    const long = 'a'.repeat(MAX_MESSAGE_LENGTH + 1)
    expect(publishBlockers({ ...validContent, message: long }, [image])[0]).toContain('Faltan datos')
  })

  it('ignores media ids that do not belong to the card', () => {
    expect(publishBlockers({ ...validContent, coverPhoto: 'other' }, [image])[0]).toContain('foto')
  })
})
