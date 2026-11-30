import { describe, expect, it } from 'vitest'
import { elapsedParts, selectUnits } from './elapsed'

const start = new Date(2024, 10, 27, 9, 0, 0)

describe('elapsedParts', () => {
  it('returns zeros before the event', () => {
    expect(elapsedParts(start, new Date(2024, 10, 26))).toEqual({
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    })
  })

  it('counts calendar months without overflowing the day', () => {
    const parts = elapsedParts(new Date(2024, 0, 31, 9, 0, 0), new Date(2024, 1, 29, 8, 59, 0))
    expect(parts).toMatchObject({ years: 0, months: 0, days: 28, hours: 23, minutes: 59 })
  })

  it('splits years, months and days', () => {
    const parts = elapsedParts(start, new Date(2026, 1, 3, 9, 0, 0))
    expect(parts).toMatchObject({ years: 1, months: 2, days: 7 })
  })
})

describe('selectUnits', () => {
  it('shows hours below one day', () => {
    expect(selectUnits(start, new Date(2024, 10, 27, 12, 30, 15))).toEqual({
      units: [
        { label: 'H', value: 3 },
        { label: 'MIN', value: 30 },
        { label: 'S', value: 15 },
      ],
      scale: 'hours',
    })
  })

  it('shows days below one year', () => {
    const { units, scale } = selectUnits(start, new Date(2024, 11, 1, 12, 0, 0))
    expect(scale).toBe('days')
    expect(units[0]).toEqual({ label: 'DÍAS', value: 4 })
  })

  it('switches to years after twelve months', () => {
    const { units, scale } = selectUnits(start, new Date(2026, 0, 5, 9, 0, 0))
    expect(scale).toBe('years')
    expect(units.map((unit) => unit.label)).toEqual(['AÑOS', 'MESES', 'DÍAS'])
    expect(units[0].value).toBe(1)
  })

  it('hides the days block when it would read zero', () => {
    const { units } = selectUnits(start, new Date(2025, 10, 27, 9, 0, 0))
    expect(units).toEqual([
      { label: 'AÑOS', value: 1 },
      { label: 'MESES', value: 0 },
    ])
  })
})
