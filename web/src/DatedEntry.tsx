import type { ReactNode } from 'react'
import { DayBox } from './DayBox'

/** One dated entry of a list: the day leads, then what it is, then when. */
export function DatedEntry({
  day,
  gregorian,
  today,
  feast = false,
  geez,
  name,
  href,
  lines,
  side,
}: {
  day?: number
  gregorian: string
  today: string
  feast?: boolean
  geez?: string
  name: string
  href?: string
  /** The lines under the name, e.g. the date in full. */
  lines: (string | undefined)[]
  /** A word or a number at the right, e.g. "Feast". Its list needs the class has-side. */
  side?: ReactNode
}) {
  return (
    <li className="entry">
      <DayBox day={day} gregorian={gregorian} today={today} feast={feast} />
      <div className="body">
        <p className={feast ? 'what is-feast' : 'what'}>
          {geez && (
            <span className="geez" lang="am">
              {geez}
            </span>
          )}
          {href ? <a href={href}>{name}</a> : name}
        </p>
        <p className="when">
          {lines.map((line) => line && <span key={line} className="line">{line}</span>)}
        </p>
      </div>
      {side && <p className={feast && side === 'Feast' ? 'side is-feast' : 'side'}>{side}</p>}
    </li>
  )
}
