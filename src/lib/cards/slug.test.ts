import { describe, expect, it } from 'vitest'
import { generateCardSlug } from './slug'

describe('generateCardSlug', () => {
  it('uses the expected length and alphabet', () => {
    const slug = generateCardSlug()
    expect(slug).toHaveLength(10)
    expect(slug).toMatch(/^[a-z2-9]+$/)
    expect(slug).not.toMatch(/[0o1l]/)
  })

  it('does not repeat in a small sample', () => {
    const slugs = new Set(Array.from({ length: 200 }, () => generateCardSlug()))
    expect(slugs.size).toBe(200)
  })
})
