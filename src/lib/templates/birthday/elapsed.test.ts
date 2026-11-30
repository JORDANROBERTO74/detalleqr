import { describe, expect, it } from 'vitest'
import { ageAt, parseBirthDate, untilNextBirthday } from './elapsed'

describe('parseBirthDate', () => {
  it('accepts a real calendar day', () => {
    expect(parseBirthDate('1990-07-14')?.getFullYear()).toBe(1990)
  })

  it('rejects impossible days and empties', () => {
    expect(parseBirthDate('1990-02-30')).toBeNull()
    expect(parseBirthDate('')).toBeNull()
    expect(parseBirthDate('1990-7-14')).toBeNull()
  })
})

describe('ageAt', () => {
  it('counts the age on the birthday itself', () => {
    expect(ageAt(new Date(1990, 6, 14), new Date(2026, 6, 14, 1, 0))).toBe(36)
  })

  it('does not count the age the day before', () => {
    expect(ageAt(new Date(1990, 6, 14), new Date(2026, 6, 13, 23, 59))).toBe(35)
  })

  it('celebrates a 29 February birthday on 28 February', () => {
    expect(ageAt(new Date(1992, 1, 29), new Date(2026, 1, 28, 12, 0))).toBe(34)
    expect(ageAt(new Date(1992, 1, 29), new Date(2027, 0, 20))).toBe(34)
  })

  it('never returns a negative age for a future date', () => {
    expect(ageAt(new Date(2030, 0, 1), new Date(2026, 0, 1))).toBe(0)
  })
})

describe('untilNextBirthday', () => {
  it('reports the birthday today', () => {
    expect(untilNextBirthday(new Date(1990, 6, 14), new Date(2026, 6, 14, 18, 0))).toEqual({
      days: 0,
      isToday: true,
    })
  })

  it('counts the days left this year', () => {
    expect(untilNextBirthday(new Date(1990, 6, 14), new Date(2026, 6, 1))).toEqual({
      days: 13,
      isToday: false,
    })
  })

  it('rolls over to next year once the date has passed', () => {
    const result = untilNextBirthday(new Date(1990, 6, 14), new Date(2026, 6, 20))
    expect(result.isToday).toBe(false)
    expect(result.days).toBe(359)
  })

  it('never returns a negative count for a future birth date', () => {
    expect(untilNextBirthday(new Date(2030, 0, 1), new Date(2026, 0, 1)).days).toBeGreaterThanOrEqual(0)
  })
})
