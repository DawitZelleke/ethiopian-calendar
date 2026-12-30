import { useEffect } from 'react'
import { formatBoth, formatGregorian, todayIso } from '../api'
import { entries } from '../content'
import { formatDay, withoutYear } from '../dates'
import { DayBox } from '../DayBox'
import { PHOTOS } from '../river/photos'
import { Band, Page } from '../river/River'
import { pageTitle } from '../site'
import { Sources } from '../Sources'
import { lessons, publishedLessons, type Lesson } from '.'
import { useEthiopianDates } from './dates'
import { LessonEntries } from './LessonEntries'
import './lessons.css'

/** All lessons: what viewers look for after a video. The newest leads; the rest stand under their fast or feast. */
export function LessonsPage() {
  const today = todayIso()
  const [newest, ...earlier] = publishedLessons(today)

  useEffect(() => {
    document.title = pageTitle('Lessons')
  }, [])

  return (
    <Page photo={PHOTOS.lessons}>
      <Band photo={PHOTOS.lessons} name="One verse, one story" />

      <div className="sill deep">
        <div className="frame">
          <p className="lede">
            Short history lessons, each built around a Bible verse and the fast or feast of its day. I'm learning
            these one by one; follow along.
          </p>
          {newest ? <Newest lesson={newest} today={today} /> : <p className="lede">The first lesson is on its way.</p>}
        </div>
      </div>

      {earlier.length > 0 && (
        <div className="field">
          {byObservance(earlier).map(({ id, items }) => {
            const entry = entries[id]
            return (
              <section key={`${id}-${items[0].id}`} className="passage" aria-labelledby={`of-${items[0].id}`}>
                <div className="frame">
                  <div>
                    <h2 id={`of-${items[0].id}`}>
                      {entry && (
                        <span className="geez" lang="am">
                          {entry.nameGeez}
                        </span>
                      )}
                      <span className="lat">{entry?.transliteration ?? 'Earlier lessons'}</span>
                    </h2>
                    {entry && <p className="range">{entry.nameEnglish.replace(/^Fast of/, 'The Fast of')}</p>}
                    <p className="key">Newest first. Each gives its day and the verse it is built around.</p>
                    <p className="more">
                      <a href={`/${id}`}>About this {entry?.type === 'fast' ? 'fast' : 'day'}</a>
                    </p>
                  </div>
                  <LessonEntries lessons={items} today={today} verse />
                </div>
              </section>
            )
          })}
        </div>
      )}
    </Page>
  )
}

/** Lessons in the order given, grouped while they belong to the same fast or feast. */
function byObservance(list: Lesson[]): { id: string; items: Lesson[] }[] {
  const groups: { id: string; items: Lesson[] }[] = []
  for (const lesson of list) {
    const last = groups[groups.length - 1]
    if (last?.id === lesson.observance) last.items.push(lesson)
    else groups.push({ id: lesson.observance, items: [lesson] })
  }
  return groups
}

/** The newest lesson: its day leads, then its opening line, its verse and the way in. */
function Newest({ lesson, today }: { lesson: Lesson; today: string }) {
  const date = useEthiopianDates([lesson.date])[lesson.date]

  return (
    <article aria-labelledby="newest-h">
      <div className="entry lead">
        <DayBox day={date?.day} gregorian={lesson.date} today={today} />
        <div className="body">
          <h2 id="newest-h">
            <a href={`/lessons/${lesson.id}`}>{lesson.hook}</a>
          </h2>
          <p className="when">
            {lesson.date === today ? "Today's lesson" : 'The newest lesson'}, from{' '}
            {date ? formatDay(date) : withoutYear(lesson.date)}
          </p>
        </div>
      </div>
      <div className="lead-more">
        <blockquote className="quote">{lesson.verse.translation}</blockquote>
        <p className="cite">{lesson.verse.reference}</p>
        <p className="actions">
          <a className="btn" href={`/lessons/${lesson.id}`}>
            Read the lesson
          </a>
        </p>
      </div>
    </article>
  )
}

/** One lesson, in full: the page a video points to. */
export function LessonPage({ id }: { id: string }) {
  const lesson = lessons.find((l) => l.id === id)
  const today = todayIso()
  const dates = useEthiopianDates(lesson ? [lesson.date] : [])

  useEffect(() => {
    document.title = pageTitle(lesson ? lesson.hook : 'Lesson not found')
  }, [lesson])

  if (!lesson) {
    return (
      <Page photo={PHOTOS.lesson}>
        <Band photo={PHOTOS.lesson} name="Lesson not found" />
        <div className="field deep holding">
          <p className="passage">
            <a href="/lessons">See all lessons</a>
          </p>
        </div>
      </Page>
    )
  }

  const date = dates[lesson.date]
  const entry = entries[lesson.observance]

  return (
    <Page photo={PHOTOS.lesson}>
      <Band photo={PHOTOS.lesson} name={lesson.hook} />

      <div className="sill deep">
        <div className="frame">
          <div className="entry">
            <DayBox day={date?.day} gregorian={lesson.date} today={today} />
            <div className="body">
              <p className="what">
                {entry && (
                  <span className="geez" lang="am">
                    {entry.nameGeez}
                  </span>
                )}
                <a href={`/${lesson.observance}`}>{entry?.transliteration ?? lesson.observance}</a>
              </p>
              <p className="when">{date ? formatBoth(date) : formatGregorian(lesson.date)}</p>
            </div>
          </div>
          <div>
            <blockquote className="verse">
              {lesson.verse.text && (
                <p className="geez" lang="am">
                  {lesson.verse.text}
                </p>
              )}
              <p className="lat">{lesson.verse.translation}</p>
            </blockquote>
            <p className="cite">{lesson.verse.reference}</p>
          </div>
        </div>
      </div>

      <div className="field">
        <section className="passage" aria-labelledby="story-h">
          <div className="frame">
            <h2 id="story-h">The story</h2>
            <div className="read">
              {lesson.story.map((beat) => (
                <p key={beat}>{beat}</p>
              ))}
            </div>
          </div>
        </section>

        <section className="passage" aria-labelledby="why-h">
          <div className="frame">
            <h2 id="why-h">Why it matters</h2>
            <div className="read">
              <p className="first">{lesson.meaning}</p>
            </div>
          </div>
        </section>

        <section className="passage" aria-labelledby="sources-h">
          <div className="frame">
            <h2 className="minor" id="sources-h">
              Sources
            </h2>
            <div>
              <Sources sources={lesson.sources} />
              {!lesson.review.reviewed && (
                <p className="cite">I'm still learning this one, and it hasn't been reviewed yet.</p>
              )}
              <p className="actions onward">
                <a className="btn" href={`/${lesson.observance}`}>
                  About {entry?.transliteration ?? 'this day'}
                </a>
                <a href="/lessons">All lessons</a>
              </p>
            </div>
          </div>
        </section>
      </div>
    </Page>
  )
}
