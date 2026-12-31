import { useEffect, type CSSProperties } from 'react'
import { PHOTOS } from '../river/photos'
import { Band, Page, RiverWindow } from '../river/River'
import { pageTitle } from '../site'
import { useHash } from '../useHash'
import './about.css'

const WIDGET_SNIPPET = `<div class="ethiopian-calendar" data-view="month"></div>
<script src="https://dawitzelleke.github.io/ethiopian-calendar/widget.js" defer></script>`

const CHECKS = [
  'Every day from 1900 to 2100 converts to the Ethiopian calendar and back without a mistake.',
  'Easter matches an independent Easter calculation for every year from 1900 to 2099.',
  'Every movable feast in the Ethiopian years 1892 to 2092 falls within the earliest and latest dates the church publishes for it, on the right day of the week.',
  'The results were compared with two other open-source Ethiopian calendar programs, and every difference was traced to its cause.',
  'The fasting rules were confirmed with people who keep them.',
]

/** What the Ethiopian calendar is, how the dates are worked out, and how they're checked. */
export function AboutPage() {
  useEffect(() => {
    document.title = pageTitle('About')
  }, [])
  useHash(true)

  return (
    <Page photo={PHOTOS.about}>
      <Band photo={PHOTOS.about} name="Why 13 months?" />

      <div className="sill deep">
        <div className="frame">
          <p className="lede">
            The Ethiopian calendar has twelve months of thirty days, then a thirteenth month, Pagume, of five days, or
            six in a leap year. That thirteenth month gives this site its name.
          </p>
          <YearScale />
        </div>
      </div>

      <div className="field">
        <section className="passage" aria-labelledby="different-h">
          <div className="frame">
            <h2 id="different-h">A different year</h2>
            <div className="read">
              <p>
                The Ethiopian year begins on Meskerem 1, in September. The Ethiopian Orthodox Church dates the years
                from the birth of Christ by its own reckoning, so the Ethiopian year is seven or eight years behind the
                Gregorian one: Meskerem 2019 began in September 2026.
              </p>
              <p>
                Each year is dedicated to one of the four Evangelists in turn: Matthew, Mark, Luke and John. The year of
                Luke is the leap year, the one with a sixth day of Pagume.
              </p>
            </div>
          </div>
        </section>

        <section className="passage" aria-labelledby="worked-h">
          <div className="frame">
            <h2 id="worked-h">How the dates are worked out</h2>
            <div className="read">
              <p>
                Many feasts fall on fixed Ethiopian dates. Christmas (Genna) is Tahsas 29, or Tahsas 28 in the year
                after a leap year. Easter (Fasika) and the fasts and feasts around it move every year. The church
                calculates them with <strong>Bahire Hasab</strong>, a traditional method that uses a 19-year cycle of
                the sun and moon, finds the start of the Fast of Nineveh, and counts every movable feast from there.
              </p>
              <p>
                This site does that calculation from the rules themselves, for any year.{' '}
                <a href="/bahire-hasab">See the working for this year, step by step</a>.
              </p>
              <p>
                Church sources don't all count the fasts the same way. This site counts 55 days for Abiy Tsom, 15 for
                Tsome Filseta and 44 for Tsome Nebiyat, or 43 in the year after a leap year, as the church teachers
                cited below do. The church's 1970 book counts 56, 16 and 40.
              </p>
            </div>
          </div>
        </section>

        <section className="passage" aria-labelledby="checked-h">
          <div className="frame">
            <h2 id="checked-h">How the dates are checked</h2>
            <div className="read">
              <ul className="rows">
                {CHECKS.map((check) => (
                  <li key={check}>{check}</li>
                ))}
              </ul>
              <p>
                The full details are in the{' '}
                <a href="https://github.com/DawitZelleke/ethiopian-calendar#how-i-know-its-correct">source code</a>.
              </p>
            </div>
          </div>
        </section>
      </div>

      <section id="parishes" aria-labelledby="parishes-h">
        <RiverWindow photo={PHOTOS.about}>
          <h2 id="parishes-h">For parishes</h2>
        </RiverWindow>
        <div className="field deep">
          <div className="passage">
            <div className="frame">
              <div className="read">
                <p className="first">
                  Any church website can show this calendar, updated automatically every year, by pasting two lines into
                  a page (for example a WordPress “Custom HTML” block):
                </p>
              </div>
              <div className="read">
                <pre className="snippet">
                  <code>{WIDGET_SNIPPET}</code>
                </pre>
                <p>
                  It shows the month in Amharic and English with every fast and feast, and lets members add the calendar
                  to their phones in one tap. A parish's own days, such as when its tabot comes out, can be added too.{' '}
                  <a href="https://dawitzelleke.github.io/ethiopian-calendar/">See it working</a>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="field">
        <section className="passage" aria-labelledby="sources-h">
          <div className="frame">
            <h2 id="sources-h">Sources</h2>
            <ul className="rows">
              <li>
                <a href="https://www.ethiopianorthodox.org/english/calendar.html">
                  The Ethiopian Orthodox Church (Aymero W. and Joachim M., 1970)
                </a>
                , as published by the Ethiopian Orthodox Tewahedo Church
              </li>
              <li>
                <a href="https://www.eotc-ma.com/the-order-of-fasts">The order of fasts</a>, Keraneyo Medhane Alem
                church, Toronto: Abiy Tsom as 55 days
              </li>
              <li>
                <a href="https://eotcmk.org/e/the-fast-of-saint-mary/">The Fast of Saint Mary</a>, Mahibere Kidusan:
                Tsome Filseta as 15 days
              </li>
              <li>
                <a href="https://astemhro.com/2019/11/23/fasting-of-prophets/">Astemhro’s teaching on Tsome Nebiyat</a>: 44 days, or
                43 in the year after a leap year
              </li>
              <li>Church articles, and teachings shared in the parish community, credited on each page</li>
              <li>
                Bible quotations from the <a href="https://ebible.org/eng-web/">World English Bible</a> (public domain)
              </li>
            </ul>
          </div>
        </section>

        <section className="passage" aria-labelledby="who-h">
          <div className="frame">
            <h2 id="who-h">Who's behind this</h2>
            <div className="read">
              <p className="first">
                I grew up around the Ethiopian Orthodox calendar but never fully understood it, so I'm learning it one
                fast and feast at a time and sharing what I learn.
              </p>
              <p>
                Where something comes from a priest, a teacher or the church's own publications, it says so; where I'm
                still unsure, it's marked as not yet reviewed. If you spot a mistake, I'd be grateful to hear about it.
              </p>
            </div>
          </div>
        </section>
      </div>
    </Page>
  )
}

/** The year drawn to scale: twelve months of thirty days, then Pagume. */
function YearScale() {
  const months = [...Array<number>(12).fill(30), 5]

  return (
    <div>
      <p className="count-head">
        <span className="count-day">13 months</span>
        <span className="count-left">12 of 30 days, then Pagume</span>
      </p>
      <div
        className="year"
        role="img"
        aria-label="The Ethiopian year drawn to scale: twelve months of thirty days each, then Pagume, the thirteenth month, of five days."
      >
        {months.map((days, i) => (
          <i key={i} style={{ '--days': days } as CSSProperties}>
            <b>{i + 1}</b>
          </i>
        ))}
      </div>
      <p className="count-ends">
        <span>Meskerem 1, in September</span>
        <span>Pagume, 5 days, or 6 in a leap year</span>
      </p>
    </div>
  )
}
