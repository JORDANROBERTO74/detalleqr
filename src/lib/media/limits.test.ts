import { describe, expect, it } from 'vitest'
import { extensionFor, isAllowedMime, maxBytesFor, validateMedia } from './limits'

describe('media limits', () => {
  it('allows only the whitelisted mime types per kind', () => {
    expect(isAllowedMime('image', 'image/jpeg')).toBe(true)
    expect(isAllowedMime('image', 'image/gif')).toBe(false)
    expect(isAllowedMime('video', 'video/mp4')).toBe(true)
    expect(isAllowedMime('video', 'video/quicktime')).toBe(false)
  })

  it('rejects oversized files before they reach storage', () => {
    expect(validateMedia('image', 'image/jpeg', 6 * 1024 * 1024)).toContain('5 MB')
    expect(validateMedia('video', 'video/mp4', 31 * 1024 * 1024)).toContain('30 MB')
    expect(validateMedia('image', 'image/jpeg', 1024)).toBeNull()
  })

  it('caps images and video at the plan limits', () => {
    expect(maxBytesFor('image')).toBe(5 * 1024 * 1024)
    expect(maxBytesFor('video')).toBe(30 * 1024 * 1024)
  })

  it('maps extensions for the object key', () => {
    expect(extensionFor('image/jpeg')).toBe('jpg')
    expect(extensionFor('video/webm')).toBe('webm')
    expect(extensionFor('application/pdf')).toBe('bin')
  })
})
