import { formatShort } from './api'

/** Longer names than this do not fit a cell of the month on a phone. */
const FITS_A_PHONE = 8

/**
 * One day: the day of the Ethiopian month and, under it, the Western date. The same figures stand in the
 * month and at the head of every dated entry. Blue is today, red is a feast, and a day already past is lighter.
 * In the month, a short line at the foot of a day marks a fast.
 */
export function DayBox({
  day,
  gregorian,
  today,
  feast,
  fast,
  name,
  label,
  picked,
  onPick,
}: {
  /** The day of the Ethiopian month. Left out while it is still being fetched. */
  day?: number
  /** The same day as a Gregorian date, yyyy-MM-dd. */
  gregorian: string
  today: string
  feast?: boolean
  fast?: boolean
  /** In the month, a feast's name stands in place of the Western date. */
  name?: string
  /** Read out in place of the two numbers, for a day that can be picked. */
  label?: string
  picked?: boolean
  onPick?: () => void
}) {
  const state = gregorian === today ? ' today' : feast ? ' feast' : gregorian < today ? ' past' : ''
  const className = `day${state}${fast ? ' fast' : ''}`
  const long = name !== undefined && name.length > FITS_A_PHONE
  const inside = (
    <>
      <b>{day ?? '\u00a0'}</b>
      {name && <small className={long ? 'named is-long' : 'named'}>{name}</small>}
      {(!name || long) && <small className={long ? 'if-narrow' : undefined}>{formatShort(gregorian)}</small>}
      {fast && <span className="unseen">Fast day</span>}
    </>
  )

  return onPick ? (
    <button type="button" className={className} aria-label={label} aria-pressed={picked} onClick={onPick}>
      {inside}
    </button>
  ) : (
    <span className={className}>{inside}</span>
  )
}
