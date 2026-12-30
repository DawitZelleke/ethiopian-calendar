// How dates and small numbers are written on the page. Display only: the dates themselves come from the API.

import { formatGregorian, formatShort, type EthiopianDate, type Observance } from './api'

/** A date in both calendars without the Western year, e.g. "Tahsas 28, Wednesday, January 6". */
export function formatDay(date: EthiopianDate): string {
  return `${date.monthName} ${date.day}, ${withoutYear(date.gregorian)}`
}

/** A Gregorian date without its year, e.g. "Wednesday, January 6". */
export function withoutYear(isoDate: string): string {
  return formatGregorian(isoDate).replace(/, \d+$/, '')
}

/** A date in both calendars at its shortest, e.g. "Hidar 15, Nov 24". */
export function formatEnd(date: EthiopianDate): string {
  return `${date.monthName} ${date.day}, ${formatShort(date.gregorian)}`
}

/** Whole days from one Gregorian date to another, both as yyyy-MM-dd. */
export function daysBetween(fromIso: string, toIso: string): number {
  const utc = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number)
    return Date.UTC(y, m - 1, d)
  }
  return Math.round((utc(toIso) - utc(fromIso)) / 86_400_000)
}

/** How far off a day is, e.g. "In 8 days". */
export function inDays(days: number): string {
  return days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`
}

/** 1st, 2nd, 3rd, 11th, 21st. */
export function ordinal(n: number): string {
  const teen = n % 100 >= 11 && n % 100 <= 13
  return `${n}${teen ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`
}

/** Only a feast is shown in red: not a saint's day, and not the first day of a fast. */
export function isFeast(o: Pick<Observance, 'kind'>): boolean {
  return o.kind === 'Feast'
}

/** "Genna (Christmas)" as its two parts: the name, and what it means. */
export function nameParts(name: string): { name: string; meaning?: string } {
  const parts = /^(.+?) \((.+)\)$/.exec(name)
  return parts ? { name: parts[1], meaning: parts[2] } : { name }
}
