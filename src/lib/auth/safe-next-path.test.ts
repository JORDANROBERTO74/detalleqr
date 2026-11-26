import { describe, expect, it } from 'vitest'
import { safeNextPath } from './safe-next-path'

describe('safeNextPath', () => {
  it('keeps a relative admin path', () => {
    expect(safeNextPath('/admin')).toBe('/admin')
    expect(safeNextPath('/admin/cards/123')).toBe('/admin/cards/123')
    expect(safeNextPath('/admin/cards/123?checkout=cancelled')).toBe('/admin/cards/123?checkout=cancelled')
  })

  it('rejects absolute urls and protocol-relative paths', () => {
    const unsafe = [
      'https://evil.com',
      '//evil.com',
      '/\\evil.com',
      'javascript:alert(1)',
      '/admin\nfoo',
      '/admin foo',
      '',
      null,
      undefined,
    ]
    for (const value of unsafe) expect(safeNextPath(value)).toBe('/admin')
  })
})
