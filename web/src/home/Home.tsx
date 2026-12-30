import { useEffect, useState } from 'react'
import {
  calendarEvents,
  fetchDay,
  fetchMonth,
  fetchYear,
  formatGregorian,
  todayIso,
  type Day,
  type EthiopianDate,
  type FastPeriod,
  type Month,
  type Observance,
  type Year,
} from '../api'
import { entries, geezName } from '../content'
import { DatedEntry } from '../DatedEntry'
import { daysBetween, formatDay, formatEnd, inDays, isFeast, nameParts, ordinal, withoutYear } from '../dates'
import { FastCount } from '../FastCount'
import { geezMonth, geezNumeral, monthName } from '../geez'
import { lessons, publishedLessons } from '../lessons'
import { useEthiopianDates } from '../lessons/dates'
import { adjacentMonth, gregorianRange } from '../month/grid'
import { MonthChart, MonthLegend } from '../month/MonthChart'
import { PHOTOS } from '../river/photos'
import { Band, Page, RiverWindow } from '../river/River'
import './home.css'

/** Today: the date, whether it is a fast day, the month, what is coming up and the latest lesson. */
export function Home() {
  const [today, setToday] = useState<Day>()
  const [month, setMonth] = useState<Month>()
  const [years, setYears] = useState<Year[]>([])
  const [error, setError] = useState<string>()
  const iso = todayIso()

  useEffect(() => {
    fetchDay(todayIso())
      .then(async (day) => {
        setToday(day)
        // The next fast or feast may fall in the next Ethiopian year.
        const [m, thisYear, nextYear] = await Promise.all([
          fetchMonth(day.date.year, day.date.month),
          fetchYear(day.date.year),
          fetchYear(day.date.year + 1),
        ])
        setMonth(m)
        setYears([thisYear, nextYear])
      })
      .catch((e: Error) => setError(e.message))
  }, [])

  if (!today) {
    return (
      <Page photo={PHOTOS.today} tall>
        <div className="opening">
          <Band photo={PHOTOS.today} name={error && 'Could not load the calendar'} under={error} />
        </div>
      </Page>
    )
  }

  const date = today.date
  const longFast = today.fasts.find((f) => f.totalDays > 1)
  const period = years
    .flatMap((y) => y.fastPeriods)
    .find((p) => p.id === longFast?.id && p.start.gregorian <= iso && iso <= p.end.gregorian)
  const events = years.flatMap(calendarEvents)
  // The feast a fast leads to, when it falls on the very next day.
  const feastAfter = period && events.find((e) => isFeast(e) && daysBetween(period.end.gregorian, e.date.gregorian) === 1)
  const before = feastAfter && `, the day before ${entries[feastAfter.id]?.transliteration ?? nameParts(feastAfter.name).name}`
  const upcoming = comingUp(events, period, iso, before)
  const previous = adjacentMonth(date.year, date.month, -1)
  const next = adjacentMonth(date.year, date.month, 1)

  return (
    <Page photo={PHOTOS.today} tall>
      <div className="opening">
        <Band
          photo={PHOTOS.today}
          geez={`${geezMonth(date.month)} ${geezNumeral(date.day)}`}
          name={date.display}
          under={formatGregorian(date.gregorian)}
        />
        <section className="sill deep settle" aria-label="Today">
          <div className="frame">
            <div>
              <h2>{todayIs(today)}</h2>
              {[...today.observances, ...today.fasts].map((o) => {
                const entry = entries[o.id]
                return (
                  <p key={o.id} className="fastname">
                    {entry && (
                      <span className="geez" lang="am">
                        {entry.nameGeez}
                      </span>
                    )}
                    <span className="lat">{entry ? `${entry.transliteration}, ${titled(entry.nameEnglish)}` : o.name}</span>
                  </p>
                )
              })}
            </div>
            <div>
              {longFast ? (
                <FastCount
                  day={longFast.dayNumber}
                  total={longFast.totalDays}
                  start={period && formatEnd(period.start)}
                  end={period && formatEnd(period.end)}
                />
              ) : (
                <NextEvent event={upcoming[0]} today={iso} />
              )}
            </div>
          </div>
        </section>
      </div>

      <div className="field deep settle">
        <div className="passage fast-more">
          <div className="frame">
            <ul className="entries">
              {today.commemorations.map((c) => (
                <DatedEntry
                  key={c.id}
                  day={date.day}
                  gregorian={date.gregorian}
                  today={iso}
                  geez={c.nameAmharic}
                  name={c.name}
                  lines={[`Remembered today, as on the ${ordinal(date.day)} of every month`]}
                />
              ))}
            </ul>
            <div>
              {period && (
                <p className="lede">
                  The fast ends on {period.end.monthName} {period.end.day} ({withoutYear(period.end.gregorian)})
                  {before}.
                </p>
              )}
              <p className="actions">
                {today.observances.map((o) => (
                  <a key={o.id} className="btn" href={`/${o.id}`}>
                    About {entries[o.id]?.transliteration ?? o.name}
                  </a>
                ))}
                {today.fasts.slice(0, 1).map((fast) => (
                  <a key={fast.id} className="btn" href={`/${fast.id}`}>
                    About this fast
                  </a>
                ))}
                <a href="/feasts#subscribe">Add the fasts to my calendar</a>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="field">
        <section className="passage" aria-labelledby="month-h">
          <div className="frame">
            <div>
              <h2 id="month-h">
                <span className="geez" lang="am">
                  {geezMonth(date.month)}
                </span>
                <span className="lat">
                  {date.monthName} {date.year}
                </span>
              </h2>
              <p className="range">{month ? gregorianRange(month.days, 'words') : '\u00a0'}</p>
              <p className="key">
                Each day shows the day of {date.monthName} with the Western date under it. Days already past are set
                lighter.
              </p>
              <MonthLegend />
              <p className="more">
                <a href="/month">Open the calendar</a>
                <a href={`/month/${previous.year}/${previous.month}`}>{monthName(previous.month)}, the month before</a>
                <a href={`/month/${next.year}/${next.month}`}>{monthName(next.month)}, the month after</a>
              </p>
            </div>
            {month && <MonthChart days={month.days} today={iso} />}
          </div>
        </section>

        <section className="passage" aria-labelledby="coming-h">
          <div className="frame">
            <div>
              <h2 id="coming-h">Coming up</h2>
              <p className="more">
                <a href="/feasts">All fasts and feasts</a>
              </p>
            </div>
            <ul className="entries listed">
              {upcoming.map((u) => (
                <DatedEntry
                  key={u.key}
                  day={u.date.day}
                  gregorian={u.date.gregorian}
                  today={iso}
                  feast={u.feast}
                  geez={geezName(u.id)}
                  name={u.name}
                  href={`/${u.id}`}
                  lines={[formatDay(u.date), u.note]}
                />
              ))}
            </ul>
          </div>
        </section>
      </div>

      <LatestLesson today={iso} />
    </Page>
  )
}

/** The heading under the date: a feast first, then whether today is a fast. */
function todayIs(day: Day): string {
  if (day.observances.some(isFeast)) return 'Today is a feast'
  return day.isFastDay ? 'Today is a fast day' : 'Today is not a fast day'
}

/** "Fast of the Prophets" is written with "the" in front of it; other names stand as they are. */
function titled(nameEnglish: string): string {
  return nameEnglish.startsWith('Fast of') ? `the ${nameEnglish}` : nameEnglish
}

/** Outside a long fast, the next fast or feast stands where the count would be. */
function NextEvent({ event, today }: { event?: Upcoming; today: string }) {
  return (
    <>
      <p className="count-head">
        <span className="count-day">{event ? event.name : '\u00a0'}</span>
        <span className="count-left">{event && inDays(daysBetween(today, event.date.gregorian))}</span>
      </p>
      <p className="fastname">
        <span className="lat">{event ? formatDay(event.date) : '\u00a0'}</span>
      </p>
    </>
  )
}

/** The newest lesson, its opening line lettered into the river. */
function LatestLesson({ today }: { today: string }) {
  // Before the first lesson's day, show the first one to come.
  const lesson = publishedLessons(today)[0] ?? [...lessons].sort((a, b) => a.date.localeCompare(b.date))[0]
  const dates = useEthiopianDates(lesson ? [lesson.date] : [])
  if (!lesson) return null
  const date = dates[lesson.date]
  const when = date ? formatDay(date) : withoutYear(lesson.date)

  return (
    <section aria-labelledby="lesson-h">
      <RiverWindow photo={PHOTOS.today}>
        <h2 id="lesson-h">{lesson.hook}</h2>
      </RiverWindow>
      <div className="field deep">
        <div className="passage lesson-more">
          <div className="frame">
            <p className="when">
              {lesson.date === today ? "Today's lesson" : 'The latest lesson'}, from {when}
            </p>
            <div>
              <blockquote className="quote">{lesson.verse.translation}</blockquote>
              <p className="cite">{lesson.verse.reference}</p>
              <p className="actions">
                <a className="btn" href={`/lessons/${lesson.id}`}>
                  Read the lesson
                </a>
                <a href="/lessons">All lessons</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** One line of "Coming up". */
interface Upcoming {
  key: string
  id: string
  date: EthiopianDate
  feast: boolean
  name: string
  /** A second line under the date, e.g. "Day 44 of 44". */
  note?: string
}

/** How many lines "Coming up" shows. The whole year is on the Fasts and feasts page. */
const COMING_UP = 4

/**
 * The next few dates to know: the end of the fast under way, then feasts and the first days of fasts.
 * Saints' days are left to the Fasts and feasts page. Every date is the API's.
 */
function comingUp(events: Observance[], period: FastPeriod | undefined, today: string, before = ''): Upcoming[] {
  const list: Upcoming[] = events
    .filter((e) => e.date.gregorian > today && e.kind !== 'SaintsDay')
    .map((e) => ({ key: `${e.id}-${e.date.gregorian}`, id: e.id, date: e.date, feast: isFeast(e), name: e.name }))

  if (period && period.end.gregorian > today) {
    const english = entries[period.id]?.nameEnglish
    list.unshift({
      key: `${period.id}-ends`,
      id: period.id,
      date: period.end,
      feast: false,
      name: `${english ? `The ${english}` : period.name} ends`,
      note: `Day ${period.lengthInDays} of ${period.lengthInDays}${before}`,
    })
  }
  return list.sort((a, b) => a.date.gregorian.localeCompare(b.date.gregorian)).slice(0, COMING_UP)
}
