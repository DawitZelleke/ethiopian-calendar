// Types mirror the DTOs in EthiopianCalendar.Api/Dtos.cs.

export interface EthiopianDate {
  year: number
  month: number
  day: number
  monthName: string
  display: string
  gregorian: string // yyyy-MM-dd
}

export type ObservanceKind = 'Feast' | 'FastBegins' | 'SaintsDay'

export interface Observance {
  id: string
  name: string
  kind: ObservanceKind
  date: EthiopianDate
}

export interface FastDay {
  id: string
  name: string
  dayNumber: number
  totalDays: number
}

export interface Commemoration {
  id: string
  name: string
  nameAmharic: string
}

export interface Day {
  date: EthiopianDate
  dayOfWeek: string
  isFastDay: boolean
  fasts: FastDay[]
  observances: Observance[]
  /** Monthly feasts, e.g. St. Michael on the 12th of every month. */
  commemorations: Commemoration[]
}

export interface FastPeriod {
  id: string
  name: string
  start: EthiopianDate
  end: EthiopianDate
  lengthInDays: number
}

export interface Year {
  year: number
  observances: Observance[]
  fastPeriods: FastPeriod[]
}

/**
 * Feasts plus the first day of every fast, in date order. Movable fasts already
 * appear as observances (e.g. Abiy Tsom), so duplicates are dropped by id and date.
 */
export function calendarEvents(year: Year): Observance[] {
  const fastStarts: Observance[] = year.fastPeriods
    .filter((p) => p.lengthInDays > 1)
    .map((p) => ({ id: p.id, name: `${p.name} begins (${p.lengthInDays} days)`, kind: 'FastBegins', date: p.start }))

  const seen = new Set(year.observances.map((o) => `${o.id}|${o.date.gregorian}`))
  return [...year.observances, ...fastStarts.filter((f) => !seen.has(`${f.id}|${f.date.gregorian}`))].sort((a, b) =>
    a.date.gregorian.localeCompare(b.date.gregorian),
  )
}

export type Evangelist = 'Matthew' | 'Mark' | 'Luke' | 'John'

/** Every value of the Bahire Hasab working for one Ethiopian year, in the order it is worked out. */
export interface BahireHasab {
  year: number
  ameteAlem: number
  wenber: number
  abekte: number
  metqi: number
  bealeMetqi: EthiopianDate
  tewsak: number
  mebajaHamer: number
  nineveh: EthiopianDate
  fasika: EthiopianDate
  evangelist: Evangelist
}

export interface Occurrence {
  id: string
  name: string
  start: EthiopianDate
  end: EthiopianDate
  lengthInDays: number
  inProgress: boolean
  dayNumber: number | null
}

export interface Month {
  year: number
  month: number
  monthName: string
  days: Day[]
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`${url} returned ${response.status}`)
  }
  return (await response.json()) as T
}

export const fetchDay = (isoDate: string) => getJson<Day>(`/api/days/${isoDate}`)
export const fetchYear = (year: number) => getJson<Year>(`/api/years/${year}`)
export const fetchMonth = (year: number, month: number) => getJson<Month>(`/api/months/${year}/${month}`)
export const fetchBahireHasab = (year: number) => getJson<BahireHasab>(`/api/years/${year}/bahire-hasab`)
export const fetchNextOccurrence = (id: string, fromIso: string) =>
  getJson<Occurrence>(`/api/observances/${encodeURIComponent(id)}/next?from=${fromIso}`)

/** Today's date in the viewer's own time zone, as yyyy-MM-dd. */
export function todayIso(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function formatGregorian(isoDate: string): string {
  // Parse as a local date; new Date('2026-11-24') would be UTC midnight and can show the previous day.
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

/** A Gregorian date in short, e.g. "Dec 30", for the second line of a day box. */
export function formatShort(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/** A date in both calendars, e.g. "Tahsas 21, Wednesday, December 30, 2026". */
export function formatBoth(date: EthiopianDate): string {
  return `${date.monthName} ${date.day}, ${formatGregorian(date.gregorian)}`
}
