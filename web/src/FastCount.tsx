import type { CSSProperties } from 'react'

const TENTH = 10

/**
 * A fast counted on a ruled scale: one fine tick a day, a longer one at every tenth, a rule through the
 * days kept, and today's tick the tallest. The first and last day are written under its two ends.
 */
export function FastCount({
  day,
  total,
  start,
  end,
}: {
  day: number
  total: number
  /** Under the two ends, e.g. "Hidar 15, Nov 24". Their line is kept while they are being fetched. */
  start?: string
  end?: string
}) {
  const days = Array.from({ length: total }, (_, i) => i + 1)
  const left = total - day
  const marked = (n: number) => n === 1 || n === total || n % TENTH === 0
  // A tenth too close to today's figure, or to the last one, gives way to it.
  const crowded = (n: number, by: number) => n !== by && Math.abs(n - by) < TENTH / 2
  const figures = days.filter((n) => n === day || (marked(n) && !crowded(n, day) && !crowded(n, total)))

  return (
    <>
      <p className="count-head">
        <span className="count-day">
          Day {day} of {total}
        </span>
        <span className="count-left">{left === 0 ? 'The last day' : left === 1 ? '1 day to go' : `${left} days to go`}</span>
      </p>
      <div
        className="scale"
        role="img"
        aria-label={`A scale of the ${total} days of the fast. Today is day ${day}, and ${left} are still to come.`}
        style={{ '--day': day, '--len': total } as CSSProperties}
      >
        <span className="kept" />
        {days.map((n) => (
          <i
            key={n}
            className={[n === day ? 'now' : n > day && 'to', marked(n) && 'ten'].filter(Boolean).join(' ')}
            style={{ '--n': n } as CSSProperties}
          />
        ))}
        {figures.map((n) => (
          <b
            key={n}
            className={[n === day && 'now', n === 1 && 'first', n === total && 'last'].filter(Boolean).join(' ')}
            style={{ '--n': n } as CSSProperties}
          >
            {n}
          </b>
        ))}
      </div>
      <p className="count-ends">
        <span>{start ?? '\u00a0'}</span>
        <span>{end}</span>
      </p>
    </>
  )
}
