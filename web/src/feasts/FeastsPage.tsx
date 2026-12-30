import { useEffect, useState } from 'react'
import { fetchDay, fetchYear, todayIso, type Day, type EthiopianDate, type Year } from '../api'
import { geezName } from '../content'
import { DatedEntry } from '../DatedEntry'
import { daysBetween, formatDay, formatEnd, inDays, isFeast } from '../dates'
import { FastCount } from '../FastCount'
import { geezMonth, monthName } from '../geez'
import { Subscribe } from '../home/Subscribe'
import { PHOTOS } from '../river/photos'
import { Band, Page } from '../river/River'
import { pageTitle } from '../site'
import { useHash } from '../useHash'
import './feasts.css'

/** How many dates "Coming up" shows before the rest of the year. */
const COMING_UP = 4

/** The church year: what is happening now, what comes next, the rest of the year, and what has passed. */
export function FeastsPage() {
  const [day, setDay] = useState<Day>()
  const [years, setYears] = useState<Year[]>()
  const [error, setError] = useState<string>()
  const today = todayIso()

  useEffect(() => {
    document.title = pageTitle('Fasts and feasts')
    fetchDay(todayIso())
      .then(async (d) => {
        const both = await Promise.all([fetchYear(d.date.year), fetchYear(d.date.year + 1)])
        setDay(d)
        setYears(both)
      })
      .catch((e: Error) => setError(e.message))
  }, [])

  useHash(years !== undefined)

  return (
    <Page photo={PHOTOS.feasts}>
      <Band
        photo={PHOTOS.feasts}
        name="Fasts and feasts"
        under={day ? `The church year ${day.date.year}, each with its date` : 'The church year, each with its date'}
      />
      {day && years ? (
        <ChurchYear day={day} years={years} today={today} />
      ) : (
        <div className="field deep holding">{error && <p className="passage">Could not load the calendar: {error}</p>}</div>
      )}
      <div className="field deep">
        <Subscribe />
      </div>
    </Page>
  )
}

function ChurchYear({ day, years: [thisYear, nextYear], today }: { day: Day; years: Year[]; today: string }) {
  const longFast = day.fasts.find((f) => f.totalDays > 1)
  const period = thisYear.fastPeriods.find(
    (p) => p.id === longFast?.id && p.start.gregorian <= today && today <= p.end.gregorian,
  )
  const inThisYear = eventsOf(thisYear)
  const ahead = [...inThisYear, ...eventsOf(nextYear)].filter((e) => e.date.gregorian >= today)
  const next = ahead.slice(0, COMING_UP)
  const later = ahead.slice(COMING_UP)
  // At the very end of the year there is nothing left of it, so the next year is shown instead.
  const yearShown = later[0]?.date.year ?? nextYear.year
  const rest = later.filter((e) => e.date.year === yearShown)
  // The fast under way is already shown at the top.
  const earlier = inThisYear.filter((e) => e.date.gregorian < today && e.id !== period?.id)

  return (
    <>
      {longFast && (
        <section className="sill deep settle" aria-labelledby="now-h">
          <div className="frame">
            <div>
              <h2 id="now-h">Happening now</h2>
              <p className="fastname">
                {geezName(longFast.id) && (
                  <span className="geez" lang="am">
                    {geezName(longFast.id)}
                  </span>
                )}
                <span className="lat">{longFast.name}</span>
              </p>
            </div>
            <div>
              <FastCount
                day={longFast.dayNumber}
                total={longFast.totalDays}
                start={period && formatEnd(period.start)}
                end={period && formatEnd(period.end)}
              />
              <p className="actions">
                <a className="btn" href={`/${longFast.id}`}>
                  About this fast
                </a>
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="field settle">
        <section className="passage" aria-labelledby="next-h">
          <div className="frame">
            <div>
              <h2 id="next-h">Coming up</h2>
              <p className="more">
                <a href="#subscribe">Add the fasts to my calendar</a>
              </p>
            </div>
            <Events events={next} today={today} countdown />
          </div>
        </section>

        <section className="passage" aria-labelledby="year-h">
          <div className="frame">
            <h2 id="year-h">{yearShown === thisYear.year ? `The rest of ${yearShown}` : `The year ${yearShown}`}</h2>
            <div className="read">
              <p>
                Every Wednesday and Friday is also a fast day, except in the fifty days after Fasika and when Genna or
                Timkat falls on them.
              </p>
            </div>
          </div>
          <div className="months">
            {[...new Set(rest.map((e) => e.date.month))].map((month) => (
              <section key={month} className="frame" aria-labelledby={`month-${month}`}>
                <h3 className="month-name" id={`month-${month}`}>
                  <span className="geez" lang="am">
                    {geezMonth(month)}
                  </span>
                  <span className="lat">{monthName(month)}</span>
                </h3>
                <Events events={rest.filter((e) => e.date.month === month)} today={today} />
              </section>
            ))}
          </div>
        </section>

        {earlier.length > 0 && (
          <section className="passage" aria-labelledby="earlier-h">
            <div className="frame">
              <h2 id="earlier-h">Earlier this year</h2>
              <Events events={earlier} today={today} />
            </div>
          </section>
        )}
      </div>
    </>
  )
}

/** Dated entries, each with its kind in words at the right. */
function Events({ events, today, countdown }: { events: YearEvent[]; today: string; countdown?: boolean }) {
  return (
    <ul className="entries listed has-side">
      {events.map((e) => (
        <DatedEntry
          key={`${e.id}-${e.date.gregorian}`}
          day={e.date.day}
          gregorian={e.date.gregorian}
          today={today}
          feast={e.feast}
          geez={geezName(e.id)}
          name={e.name}
          href={`/${e.id}`}
          lines={[
            e.end ? `Begins ${formatDay(e.date)}` : formatDay(e.date),
            e.end && `Ends ${formatDay(e.end)}`,
            countdown ? inDays(daysBetween(today, e.date.gregorian)) : undefined,
          ]}
          side={e.kind}
        />
      ))}
    </ul>
  )
}

interface YearEvent {
  id: string
  name: string
  date: EthiopianDate
  /** The last day, for a fast of more than one day. */
  end?: EthiopianDate
  feast: boolean
  kind: string
}

/** Every fast, feast and saint's day of a year in date order, a fast with its length and its last day. */
function eventsOf(year: Year): YearEvent[] {
  const fasts = year.fastPeriods.map((p): YearEvent => ({
    id: p.id,
    name: p.name,
    date: p.start,
    end: p.lengthInDays > 1 ? p.end : undefined,
    feast: false,
    kind: `Fast, ${p.lengthInDays} ${p.lengthInDays === 1 ? 'day' : 'days'}`,
  }))
  const others = year.observances
    // The first day of a movable fast is an observance too; the fast itself says more.
    .filter((o) => !fasts.some((f) => f.id === o.id && f.date.gregorian === o.date.gregorian))
    .map((o): YearEvent => ({
      id: o.id,
      name: o.name,
      date: o.date,
      feast: isFeast(o),
      kind: isFeast(o) ? 'Feast' : o.kind === 'SaintsDay' ? "Saint's day" : 'Fast',
    }))
  return [...fasts, ...others].sort((a, b) => a.date.gregorian.localeCompare(b.date.gregorian))
}
