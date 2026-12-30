import { useEffect, useState } from 'react'
import {
  fetchDay,
  fetchMonth,
  fetchYear,
  formatGregorian,
  todayIso,
  type Day,
  type FastPeriod,
  type Month,
} from '../api'
import { geezName } from '../content'
import { DatedEntry } from '../DatedEntry'
import { formatDay, isFeast, nameParts, ordinal, withoutYear } from '../dates'
import { geezMonth, geezNumeral, monthName } from '../geez'
import { PHOTOS } from '../river/photos'
import { Band, Page } from '../river/River'
import { pageTitle } from '../site'
import { adjacentMonth, gregorianRange } from './grid'
import './month.css'
import { MonthChart, MonthLegend } from './MonthChart'

/** A month of the Ethiopian calendar: /month/2019/3, or /month for the current month. */
export function MonthPage({ year, month }: { year?: number; month?: number }) {
  const [data, setData] = useState<Month>()
  const [periods, setPeriods] = useState<FastPeriod[]>([])
  const [error, setError] = useState<string>()
  // The day whose detail is open, as a Gregorian date. Until one is picked, it is today.
  const [picked, setPicked] = useState<string>()
  const today = todayIso()

  useEffect(() => {
    // Without a year and month in the URL, show the month that contains today.
    const target = year && month ? Promise.resolve({ year, month }) : fetchDay(todayIso()).then((d) => d.date)
    target
      .then((t) => Promise.all([fetchMonth(t.year, t.month), fetchYear(t.year)]))
      .then(([m, y]) => {
        setData(m)
        setPeriods(y.fastPeriods)
      })
      .catch((e: Error) => setError(e.message))
  }, [year, month])

  useEffect(() => {
    if (data) document.title = pageTitle(`${data.monthName} ${data.year}`)
  }, [data])

  if (!data) {
    return (
      <Page photo={PHOTOS.month}>
        <Band photo={PHOTOS.month} name={error && 'Could not load this month'} under={error} />
        <div className="field deep holding">
          {error && (
            <p className="passage">
              <a href="/month">Go to the current month</a>
            </p>
          )}
        </div>
      </Page>
    )
  }

  const previous = adjacentMonth(data.year, data.month, -1)
  const next = adjacentMonth(data.year, data.month, 1)
  const open = data.days.find((d) => d.date.gregorian === (picked ?? today))
  const events = eventsOf(data.days, periods)

  return (
    <Page photo={PHOTOS.month}>
      <Band
        photo={PHOTOS.month}
        geez={geezMonth(data.month)}
        name={`${data.monthName} ${data.year}`}
        under={gregorianRange(data.days, 'words')}
      />

      <div className="sill deep settle">
        <nav className="pager" aria-label="Other months">
          {[
            { ...previous, which: 'before' },
            { ...next, which: 'after' },
          ].map((m) => (
            <a key={m.which} href={`/month/${m.year}/${m.month}`}>
              <span className="geez" lang="am">
                {geezMonth(m.month)}
              </span>
              <span className="lat">
                {monthName(m.month)}, the month {m.which}
              </span>
            </a>
          ))}
        </nav>
      </div>

      <div className="field settle">
        <section className="passage" aria-label={`${data.monthName} ${data.year}, day by day`}>
          <div className="frame flip">
            <div>
              <MonthChart days={data.days} today={today} picked={open?.date.gregorian} onPick={setPicked} />
              <p className="key">
                Each day shows the day of {data.monthName} with the Western date under it. Days already past are set
                lighter. Pick a day to see what falls on it.
              </p>
              <MonthLegend />
            </div>
            <div aria-live="polite">
              {open ? <DayDetail day={open} today={today} /> : <h2>Pick a day to see its fasts and feasts</h2>}
            </div>
          </div>
        </section>

        {events.length > 0 && (
          <section className="passage" aria-labelledby="falls-h">
            <div className="frame">
              <div>
                <h2 id="falls-h">Fasts and feasts this month</h2>
                <p className="more">
                  <a href="/feasts">All fasts and feasts</a>
                </p>
              </div>
              <ul className="entries listed">
                {events.map((e) => (
                  <DatedEntry
                    key={`${e.id}-${e.day.date.gregorian}`}
                    day={e.day.date.day}
                    gregorian={e.day.date.gregorian}
                    today={today}
                    feast={e.feast}
                    geez={geezName(e.id)}
                    name={e.name}
                    href={`/${e.id}`}
                    lines={e.lines}
                  />
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </Page>
  )
}

interface MonthEvent {
  day: Day
  id: string
  name: string
  feast: boolean
  lines: (string | undefined)[]
}

/** What falls in a month: each fast once, with the days it covers, then the feasts and saints' days, by date. */
function eventsOf(days: Day[], periods: FastPeriod[]): MonthEvent[] {
  const fasts = [...new Set(days.flatMap((d) => d.fasts.map((f) => f.id)))].map((id): MonthEvent => {
    const covered = days.filter((d) => d.fasts.some((f) => f.id === id))
    const [first, last] = [covered[0], covered[covered.length - 1]]
    const [from, to] = [first, last].map((d) => d.fasts.find((f) => f.id === id)!)
    const event = { day: first, id, name: from.name, feast: false }

    if (from.totalDays === 1) {
      // A fast of single days, such as the Wednesdays and Fridays.
      if (covered.length === 1) return { ...event, lines: [formatDay(first.date)] }
      const numbers = covered.map((d) => d.date.day)
      return { ...event, lines: [`${first.date.monthName} ${numbers.slice(0, -1).join(', ')} and ${numbers.at(-1)}`] }
    }

    const start = periods.find(
      (p) => p.id === id && p.start.gregorian <= first.date.gregorian && first.date.gregorian <= p.end.gregorian,
    )?.start
    const began = from.dayNumber > 1 && start ? ` The fast began on ${start.monthName} ${start.day}.` : ''
    return {
      ...event,
      lines:
        first === last
          ? [formatDay(first.date), `Day ${from.dayNumber} of ${from.totalDays}.${began}`]
          : [
              `${first.date.monthName} ${first.date.day} to ${last.date.day}, ${withoutYear(first.date.gregorian)} to ${withoutYear(last.date.gregorian)}`,
              `Days ${from.dayNumber} to ${to.dayNumber} of ${from.totalDays}.${began}`,
            ],
    }
  })

  const others = days.flatMap((day) =>
    day.observances
      // The first day of a fast is already told by the fast itself.
      .filter((o) => !fasts.some((f) => f.id === o.id))
      .map((o): MonthEvent => ({ day, id: o.id, name: o.name, feast: isFeast(o), lines: [formatDay(day.date)] })),
  )
  return [...fasts, ...others].sort((a, b) => a.day.date.gregorian.localeCompare(b.day.date.gregorian))
}

/** Everything about the picked day: the date in both scripts, whether it is a fast, and what falls on it. */
function DayDetail({ day, today }: { day: Day; today: string }) {
  const { date } = day
  const longFast = day.fasts.find((f) => f.totalDays > 1)
  const main = day.observances[0]

  return (
    <>
      <h2>
        <span className="geez" lang="am">
          {geezMonth(date.month)} {geezNumeral(date.day)}
        </span>
        <span className="lat">{date.display}</span>
      </h2>
      <p className="range">{formatGregorian(date.gregorian)}</p>
      {date.gregorian === today && (
        <p className="legend">
          <span>
            <i className="chip" />
            Today
          </span>
        </p>
      )}
      <p className="status">
        {!day.isFastDay
          ? 'Not a fast day'
          : longFast
            ? `A fast day: day ${longFast.dayNumber} of ${longFast.totalDays}`
            : 'A fast day'}
      </p>
      <ul className="falls">
        {[
          ...day.observances.map((o) => ({ id: o.id, name: o.name, feast: isFeast(o) })),
          ...day.fasts
            .filter((f) => !day.observances.some((o) => o.id === f.id))
            .map((f) => ({ id: f.id, name: f.name, feast: false })),
        ].map((o) => (
          <li key={o.id}>
            <p className={o.feast ? 'what is-feast' : 'what'}>
              {geezName(o.id) && (
                <span className="geez" lang="am">
                  {geezName(o.id)}
                </span>
              )}
              <a href={`/${o.id}`}>{o.name}</a>
            </p>
          </li>
        ))}
        {day.commemorations.map((c) => (
          <li key={c.id}>
            <p className="what">
              <span className="geez" lang="am">
                {c.nameAmharic}
              </span>
              {c.name}
            </p>
            <p className="when">Remembered on the {ordinal(date.day)} of every month</p>
          </li>
        ))}
      </ul>
      {(main ?? day.fasts[0]) && (
        <p className="actions">
          <a className="btn" href={`/${(main ?? day.fasts[0]).id}`}>
            {main ? `About ${nameParts(main.name).name}` : 'About this fast'}
          </a>
        </p>
      )}
    </>
  )
}
