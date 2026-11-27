import { describe, expect, it } from 'vitest'
import { formatCurrency, formatUsd } from './price'

describe('formatCurrency', () => {
  it('formats dollars for the pricing UI', () => {
    expect(formatUsd(1700)).toBe('$17.00')
  })

  it('formats the currency reported by the Stripe session', () => {
    expect(formatCurrency(1700, 'usd')).toMatch(/17/)
    expect(formatCurrency(1700, 'usd')).toMatch(/USD/)
    expect(formatCurrency(20968, 'bob')).toMatch(/209/)
    expect(formatCurrency(20968, 'bob')).toMatch(/Bs/)
  })

  it('falls back to dollars for an unknown currency', () => {
    expect(formatCurrency(1700, 'not-a-currency')).toBe('$17.00')
  })
})
