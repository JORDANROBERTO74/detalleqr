/**
 * Birthday arithmetic. Separate from the graduation counter on purpose: a
 * birthday needs the completed age and the days left until the next one, not
 * a "time since" elapsed clock.
 */

/** YYYY-MM-DD as a local date; null when the string is not a real calendar day. */
export function parseBirthDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null

  return date
}

function dayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 1)
  return Math.floor((date.getTime() - start.getTime()) / 86_400_000)
}

/**
 * The anniversary falls on 28 February in non-leap years for someone born on
 * 29 February, so the celebration is never skipped.
 */
function anniversaryIn(year: number, birthDate: Date): Date {
  const month = birthDate.getMonth()
  const day = birthDate.getDate()
  const candidate = new Date(year, month, day)
  if (candidate.getMonth() !== month) return new Date(year, month + 1, 0)
  return candidate
}

/** Completed age in years; 0 before the birthday exists in the calendar. */
export function ageAt(birthDate: Date, now: Date): number {
  let age = now.getFullYear() - birthDate.getFullYear()
  if (dayOfYear(now) < dayOfYear(anniversaryIn(now.getFullYear(), birthDate))) age -= 1
  return Math.max(0, age)
}

/** Whole days left until the next birthday. `isToday` is a calendar check, not a diff. */
export function untilNextBirthday(birthDate: Date, now: Date): { days: number; isToday: boolean } {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const thisYear = anniversaryIn(now.getFullYear(), birthDate)

  if (thisYear.getTime() === today.getTime()) return { days: 0, isToday: true }

  const target = thisYear < today ? anniversaryIn(now.getFullYear() + 1, birthDate) : thisYear
  const days = Math.round((target.getTime() - today.getTime()) / 86_400_000)
  return { days: Math.max(0, days), isToday: false }
}
