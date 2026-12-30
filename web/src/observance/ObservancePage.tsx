import { useEffect, useState } from 'react'
import { fetchNextOccurrence, fetchYear, formatGregorian, todayIso, type Observance, type Occurrence } from '../api'
import { entries, geezName, type Entry } from '../content'
import { DatedEntry } from '../DatedEntry'
import { daysBetween, formatDay, formatEnd, inDays, isFeast, nameParts, withoutYear } from '../dates'
import { FastCount } from '../FastCount'
import { publishedLessons } from '../lessons'
import { useEthiopianDates } from '../lessons/dates'
import { LessonEntries } from '../lessons/LessonEntries'
import { PHOTOS } from '../river/photos'
import { Band, Page, RiverWindow } from '../river/River'
import { pageTitle } from '../site'
import { Sources } from '../Sources'
import './observance.css'

/** A shareable page for one fast or feast, e.g. /tsome-nebiyat. This is where videos send viewers. */
export function ObservancePage({ id }: { id: string }) {
  const entry = entries[id]
  const [occurrence, setOccurrence] = useState<Occurrence>()
  const [feastAfter, setFeastAfter] = useState<Observance>()
  const [notFound, setNotFound] = useState(false)
  const today = todayIso()

  useEffect(() => {
    fetchNextOccurrence(id, todayIso()).then(
      (o) => {
        setOccurrence(o)
        if (o.lengthInDays === 1) return
        // The feast a fast leads to, when it falls on the very next day. Without an answer it is left out.
        fetchYear(o.end.year).then(
          (y) =>
            setFeastAfter(
              y.observances.find((e) => isFeast(e) && daysBetween(o.end.gregorian, e.date.gregorian) === 1),
            ),
          () => {},
        )
      },
      () => setNotFound(true),
    )
  }, [id])

  // Hooks must run on every render, so this comes before the early return below.
  useDocumentTitle(entry ? `${entry.transliteration} (${entry.nameEnglish})` : occurrence?.name)

  if (notFound) {
    return (
      <Page photo={PHOTOS.observance}>
        <Band photo={PHOTOS.observance} name="Not found" under={`There is no fast or feast called "${id}".`} />
        <div className="field deep holding">
          <p className="passage">
            <a href="/feasts">See every fast and feast</a>
          </p>
        </div>
      </Page>
    )
  }

  const isFast = entry ? entry.type === 'fast' : (occurrence?.lengthInDays ?? 1) > 1
  const title = entry
    ? { name: entry.transliteration, meaning: entry.nameEnglish.replace(/^Fast of/, 'The Fast of') }
    : occurrence && nameParts(occurrence.name)
  const itsLessons = publishedLessons(today).filter((l) => l.observance === id)

  return (
    <Page photo={PHOTOS.observance}>
      <Band photo={PHOTOS.observance} geez={geezName(id)} name={title?.name} under={title?.meaning} />

      {occurrence ? <When occurrence={occurrence} today={today} /> : <div className="sill deep holding" />}

      <div className="field settle">
        {entry ? (
          <About entry={entry} />
        ) : (
          <div className="passage">
            <div className="frame">
              <h2>About this day</h2>
              <div className="read">
                <p>I haven't written about this one yet.</p>
              </div>
            </div>
          </div>
        )}
        {occurrence && occurrence.lengthInDays > 1 && (
          <Span occurrence={occurrence} feastAfter={feastAfter} today={today} />
        )}
        {entry && entry.sources.length > 0 && (
          <section className="passage" aria-labelledby="sources-h">
            <div className="frame">
              <h2 className="minor" id="sources-h">
                Sources
              </h2>
              <Sources sources={entry.sources} />
            </div>
          </section>
        )}
      </div>

      {entry?.verse && (
        <RiverWindow photo={PHOTOS.observance}>
          <div>
            <blockquote className="verse">
              <p className="geez" lang="am">
                {entry.verse.text}
              </p>
              {entry.verse.translation && <p className="lat">{entry.verse.translation}</p>}
            </blockquote>
            <p className="cite">{entry.verse.reference}</p>
          </div>
        </RiverWindow>
      )}

      {itsLessons.length > 0 && (
        <div className="field deep">
          <section className="passage" aria-labelledby="lessons-h">
            <div className="frame">
              <div>
                <h2 id="lessons-h">Lessons from this {isFast ? 'fast' : 'feast'}</h2>
                <p className="more">
                  <a href="/lessons">All lessons</a>
                </p>
              </div>
              <LessonEntries lessons={itsLessons.slice(0, 5)} today={today} />
            </div>
          </section>
        </div>
      )}
    </Page>
  )
}

/** Straight under the name: the count of a fast under way, or how far off the next one is. */
function When({ occurrence: o, today }: { occurrence: Occurrence; today: string }) {
  const isLong = o.lengthInDays > 1
  const counting = isLong && o.inProgress && o.dayNumber !== null

  return (
    <section className="sill deep settle" aria-label="When it falls">
      <div className="frame">
        <div>
          <h2>{o.inProgress ? (isLong ? 'Happening now' : 'Today') : 'The next one'}</h2>
          <p className="fastname">
            <span className="lat">
              {counting
                ? `It ends on ${formatGregorian(o.end.gregorian)}.`
                : isLong
                  ? `It begins on ${formatGregorian(o.start.gregorian)}, and lasts ${o.lengthInDays} days.`
                  : `It falls on ${formatGregorian(o.start.gregorian)}.`}
            </span>
          </p>
        </div>
        <div>
          {counting ? (
            <FastCount day={o.dayNumber!} total={o.lengthInDays} start={formatEnd(o.start)} end={formatEnd(o.end)} />
          ) : (
            <p className="count-head">
              <span className="count-day">
                {o.start.monthName} {o.start.day}, {o.start.year}
              </span>
              {!o.inProgress && <span className="count-left">{inDays(daysBetween(today, o.start.gregorian))}</span>}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

/** The dates of a fast that matter: its first day, today, its last day, and the feast it leads to. */
function Span({ occurrence: o, feastAfter, today }: { occurrence: Occurrence; feastAfter?: Observance; today: string }) {
  const middle = o.inProgress && o.dayNumber !== null && today > o.start.gregorian && today < o.end.gregorian
  const said = (day: string, gregorian: string) => (gregorian === today ? `${day}, today` : day)

  return (
    <section className="passage" aria-labelledby="span-h">
      <div className="frame">
        <h2 id="span-h">
          From {o.start.monthName} {o.start.day} to {o.end.monthName} {o.end.day}
        </h2>
        <ul className="entries listed">
          <DatedEntry
            day={o.start.day}
            gregorian={o.start.gregorian}
            today={today}
            name={said('Day 1', o.start.gregorian)}
            lines={[formatDay(o.start)]}
          />
          {middle && <TodayEntry day={o.dayNumber!} today={today} />}
          <DatedEntry
            day={o.end.day}
            gregorian={o.end.gregorian}
            today={today}
            name={said(`Day ${o.lengthInDays}, the last day`, o.end.gregorian)}
            lines={[formatDay(o.end)]}
          />
          {feastAfter && (
            <DatedEntry
              day={feastAfter.date.day}
              gregorian={feastAfter.date.gregorian}
              today={today}
              feast
              geez={geezName(feastAfter.id)}
              name={feastAfter.name}
              href={`/${feastAfter.id}`}
              lines={[formatDay(feastAfter.date)]}
            />
          )}
        </ul>
      </div>
    </section>
  )
}

/** Today inside a fast. Its Ethiopian date is asked for, because the occurrence gives only the first and last day. */
function TodayEntry({ day, today }: { day: number; today: string }) {
  const date = useEthiopianDates([today])[today]
  return (
    <DatedEntry
      day={date?.day}
      gregorian={today}
      today={today}
      name={`Day ${day}, today`}
      lines={[date ? formatDay(date) : withoutYear(today)]}
    />
  )
}

/** The words about a fast or feast: what it is, why it matters, what to abstain from, what people do. */
function About({ entry }: { entry: Entry }) {
  const draft = !entry.review.reviewed && (
    <p className="cite">Draft: I'm still learning this one, and the text hasn't been reviewed yet.</p>
  )

  return (
    <>
      <div className="passage">
        <div className="frame flip">
          <div className="read">
            <p className="first">{entry.whatItIs}</p>
            <p>{entry.whyItMatters}</p>
            {!entry.abstainFrom && entry.whatPeopleDo.length === 0 && draft}
          </div>
          <div>
            {entry.alsoKnownAs && entry.alsoKnownAs.length > 0 && (
              <>
                <h2 className="minor">Also called</h2>
                <ul className="aka">
                  {entry.alsoKnownAs.map((name) => {
                    // Written as "ጾመ አዳም · Tsome Adam": Ge'ez, then English letters.
                    const [geez, latin] = name.split(' · ')
                    return (
                      <li key={name}>
                        {latin && (
                          <span className="geez" lang="am">
                            {geez}
                          </span>
                        )}
                        <span className="lat">{latin ?? name}</span>
                      </li>
                    )
                  })}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>

      {entry.abstainFrom && (
        <section className="passage" aria-labelledby="abstain-h">
          <div className="frame">
            <h2 id="abstain-h">Abstain from</h2>
            <div className="read">
              <p>{entry.abstainFrom}</p>
              {entry.whatPeopleDo.length === 0 && draft}
            </div>
          </div>
        </section>
      )}

      {entry.whatPeopleDo.length > 0 && (
        <section className="passage" aria-labelledby="people-h">
          <div className="frame">
            <h2 id="people-h">What people do</h2>
            <div className="read">
              <ul className="rows">
                {entry.whatPeopleDo.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {draft}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

function useDocumentTitle(title?: string) {
  useEffect(() => {
    if (title) document.title = pageTitle(title)
  }, [title])
}
