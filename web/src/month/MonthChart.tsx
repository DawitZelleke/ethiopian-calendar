import type { Day } from '../api'
import { isFeast, nameParts } from '../dates'
import { DayBox } from '../DayBox'
import { WEEKDAYS, weeks } from './grid'

/** One month as a table of weeks, Sunday first. With onPick, each day is a button and the month is larger. */
export function MonthChart({
  days,
  today,
  picked,
  onPick,
}: {
  days: Day[]
  today: string
  picked?: string
  onPick?: (gregorian: string) => void
}) {
  return (
    <div className={onPick ? 'chart big' : 'chart'}>
      {WEEKDAYS.map((w) => (
        <div key={w} className="dow">
          {w}
        </div>
      ))}
      {weeks(days)
        .flat()
        .map((day, i) => {
          if (!day) return <div key={`empty-${i}`} className="blank" />
          const feast = day.observances.find(isFeast)
          return (
            <DayBox
              key={day.date.gregorian}
              day={day.date.day}
              gregorian={day.date.gregorian}
              today={today}
              feast={feast !== undefined}
              fast={day.isFastDay}
              name={feast && nameParts(feast.name).name}
              label={[
                `${day.date.display}, ${day.dayOfWeek}`,
                ...day.fasts.map((f) => f.name),
                ...day.observances.map((o) => o.name),
              ].join('. ')}
              picked={onPick ? day.date.gregorian === picked : undefined}
              onPick={onPick && (() => onPick(day.date.gregorian))}
            />
          )
        })}
    </div>
  )
}

/** What the marks in the month mean. */
export function MonthLegend() {
  return (
    <p className="legend">
      <span>
        <i className="chip" />
        Today
      </span>
      <span>
        <i className="chip is-feast" />A feast
      </span>
      <span>
        <i className="chip is-fast" />A fast day
      </span>
    </p>
  )
}
