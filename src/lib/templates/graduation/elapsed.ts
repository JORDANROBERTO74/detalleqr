export type CountUnit = { label: string; value: number }
export type CountScale = 'hours' | 'days' | 'years'

/** Adds calendar months, clamping the day so 31 Jan + 1 month is 28/29 Feb, not 3 Mar. */
function addMonths(date: Date, months: number) {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1)
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  first.setDate(Math.min(date.getDate(), lastDay))
  first.setHours(date.getHours(), date.getMinutes(), date.getSeconds(), 0)
  return first
}

/** Whole calendar units between start and now. All zero while now < start. */
export function elapsedParts(start: Date, now: Date) {
  if (now < start) return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 }

  let years = now.getFullYear() - start.getFullYear()
  let anchor = addMonths(start, years * 12)
  if (anchor > now) {
    years -= 1
    anchor = addMonths(start, years * 12)
  }

  let months = (now.getFullYear() - anchor.getFullYear()) * 12 + (now.getMonth() - anchor.getMonth())
  let monthAnchor = addMonths(anchor, months)
  if (monthAnchor > now) {
    months -= 1
    monthAnchor = addMonths(anchor, months)
  }

  const remaining = Math.max(0, now.getTime() - monthAnchor.getTime())
  const days = Math.floor(remaining / 86_400_000)
  const hours = Math.floor((remaining % 86_400_000) / 3_600_000)
  const minutes = Math.floor((remaining % 3_600_000) / 60_000)
  const seconds = Math.floor((remaining % 60_000) / 1000)

  return { years, months, days, hours, minutes, seconds }
}

/**
 * Only the units needed to read the magnitude at a glance: hours, then days,
 * then years. Six blocks never show at once.
 */
export function selectUnits(start: Date, now: Date): { units: CountUnit[]; scale: CountScale } {
  if (now < start) {
    return {
      units: [
        { label: 'H', value: 0 },
        { label: 'MIN', value: 0 },
        { label: 'S', value: 0 },
      ],
      scale: 'hours',
    }
  }

  const parts = elapsedParts(start, now)
  const totalHours = Math.floor((now.getTime() - start.getTime()) / 3_600_000)

  if (totalHours < 24) {
    return {
      units: [
        { label: 'H', value: parts.hours },
        { label: 'MIN', value: parts.minutes },
        { label: 'S', value: parts.seconds },
      ],
      scale: 'hours',
    }
  }

  if (parts.years === 0) {
    return {
      units: [
        { label: 'DÍAS', value: parts.days },
        { label: 'H', value: parts.hours },
        { label: 'MIN', value: parts.minutes },
      ],
      scale: 'days',
    }
  }

  const units: CountUnit[] = [
    { label: 'AÑOS', value: parts.years },
    { label: 'MESES', value: parts.months },
  ]
  if (parts.days > 0) units.push({ label: 'DÍAS', value: parts.days })
  return { units, scale: 'years' }
}
