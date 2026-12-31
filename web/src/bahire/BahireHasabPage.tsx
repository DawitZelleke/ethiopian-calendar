import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import {
  fetchBahireHasab,
  fetchDay,
  fetchYear,
  formatBoth,
  formatGregorian,
  todayIso,
  type BahireHasab,
  type Observance,
} from '../api'
import { geezName, type Source } from '../content'
import { DatedEntry } from '../DatedEntry'
import { daysBetween, isFeast } from '../dates'
import { PHOTOS } from '../river/photos'
import { Band, Page } from '../river/River'
import { pageTitle } from '../site'
import { Sources } from '../Sources'
import './bahire.css'

/** The fasts and feasts that move with Fasika: the same list as MoveableFeasts.cs in the engine. */
const MOVABLE = [
  'tsome-nenewe',
  'abiy-tsom',
  'debre-zeit',
  'hosanna',
  'siklet',
  'fasika',
  'rikbe-kahnat',
  'erget',
  'paraclete',
  'tsome-hawaryat',
  'tsome-dihnet',
]

/** Where each step and its rule can be read. */
const SOURCES: Source[] = [
  {
    title: 'Bahire Hasab, the Ethiopian Calendar (Keraneyo Medhane Alem church, Toronto): every step, in English',
    url: 'https://www.eotc-ma.com/post/bahire-hasab-the-ethiopian-calendar',
  },
  {
    title: 'የኢትዮጵያ ዘመን አቈጣጠር (Mahibere Kidusan): the year of the world, Abekte, Metqi and the year Metqi is 0',
    url: 'https://eotcmk.org/a/የኢትዮጵያ-ዘመን-አቆጣጠር/',
  },
  {
    title: 'የአጽዋማት ባሕረ ሐሳባዊ ቀመር (Mahibere Kidusan): the month of Nineveh, and the days from Nineveh to each fast and feast',
    url: 'https://eotcmk.org/a/የ፳፻፲፩-ዓ-ም-የአጽዋማት-ባሕረ-ሐሳባዊ/',
  },
  {
    title: 'ባሕረ ሀሳብ (Mahibere Kidusan): the meaning of the name',
    url: 'https://eotcmk.org/a/ባሕረ-ሀሳብ/',
  },
  {
    title: 'The Ethiopian Orthodox Church (Aymero W. and Joachim M., 1970): the Evangelists and the leap year',
    url: 'https://www.ethiopianorthodox.org/english/calendar.html',
  },
]

interface Step {
  geez: string
  name: string
  /** What the step is, in plain words. */
  what: string
  /** The working, with this year's numbers. A figure carried in from an earlier step is set heavier. */
  working: ReactNode
  result: string
  /** A second line under the result, e.g. the Gregorian date. */
  detail?: string
  feast?: boolean
}


/**
 * Bahire Hasab for one year, step by step: /bahire-hasab/2019, or /bahire-hasab for this year.
 * Every number comes from the API. This page only lays the working out.
 */
export function BahireHasabPage({ year }: { year?: number }) {
  const [working, setWorking] = useState<BahireHasab>()
  const [movable, setMovable] = useState<Observance[]>([])
  const [error, setError] = useState<string>()
  const today = todayIso()

  useEffect(() => {
    // Without a year in the URL, show the Ethiopian year that contains today.
    const target = year ? Promise.resolve(year) : fetchDay(todayIso()).then((d) => d.date.year)
    target
      .then((y) => Promise.all([fetchBahireHasab(y), fetchYear(y)]))
      .then(([b, y]) => {
        setWorking(b)
        setMovable(y.observances.filter((o) => MOVABLE.includes(o.id)))
      })
      .catch((e: Error) => setError(e.message))
  }, [year])

  useEffect(() => {
    document.title = pageTitle(working ? `Bahire Hasab ${working.year}` : 'Bahire Hasab')
  }, [working])

  return (
    <Page photo={PHOTOS.bahireHasab}>
      <Band photo={PHOTOS.bahireHasab} geez="ባሕረ ሐሳብ" name="Bahire Hasab" under="The sea of reckoning" />

      <div className="sill deep">
        <div className="frame">
          <div className="read">
            <p className="first">
              Fasika (Easter) and the fasts and feasts around it move every year. The church works them out by
              calculation, starting from the year of the world.
            </p>
          </div>
          <div className="read">
            <p>
              This is that working for one year, step by step, with the same numbers this site uses for every date on
              its calendar.
            </p>
          </div>
        </div>
      </div>

      {working ? (
        <Working b={working} movable={movable} today={today} />
      ) : (
        <div className="field holding">
          {error && (
            <p className="passage">
              Could not load this year: {error}. <a href="/bahire-hasab">Go to this year</a>.
            </p>
          )}
        </div>
      )}

      <div className="field deep">
        <section className="passage" aria-labelledby="method-h">
          <div className="frame">
            <h2 id="method-h">About the method</h2>
            <div className="read">
              <p>
                The church's teachers explain the name as the reckoning of time. The method uses a 19-year cycle, after
                which the sun and the moon come back together. Wenber comes from that cycle, and Abekte and Metqi come
                from Wenber.
              </p>
              <p>
                Once every 19 years Metqi comes out as 0. The church then takes the weekday of Meskerem 30, so this page
                writes Metqi as 30 in those years.
              </p>
              <p>
                Fasika worked out this way matches an independent Easter calculation for every year from 1900 to 2099.{' '}
                <a href="/about">How the dates are checked</a>,{' '}
                <a href="https://github.com/DawitZelleke/ethiopian-calendar#how-i-know-its-correct">source code</a>
              </p>
              <p className="cite">
                Draft: the wording is mine, from the sources below, and it hasn't been reviewed yet.
              </p>
            </div>
          </div>
        </section>

        <section className="passage" aria-labelledby="sources-h">
          <div className="frame">
            <h2 className="minor" id="sources-h">
              Sources
            </h2>
            <Sources sources={SOURCES} />
          </div>
        </section>
      </div>
    </Page>
  )
}

/** The worked example for one year, and the dates that follow from its answer. */
function Working({ b, movable, today }: { b: BahireHasab; movable: Observance[]; today: string }) {
  const follows = movable.map((o) => ({ ...o, days: daysBetween(b.nineveh.gregorian, o.date.gregorian) }))

  return (
    <div className="field settle">
      <section className="passage" aria-labelledby="working-h">
        <div className="frame">
          <div>
            <h2 id="working-h">The working for {b.year}</h2>
            <p className="more">
              <a href={`/bahire-hasab/${b.year - 1}`}>{b.year - 1}, the year before</a>
              <a href={`/bahire-hasab/${b.year + 1}`}>{b.year + 1}, the year after</a>
            </p>
          </div>
          <p className="key">
            Each step has its rule in words, then one line of working with the result at the right. A figure carried in
            from an earlier step is set heavier.
          </p>
        </div>

        <ol className="steps" role="list">
          {steps(b).map((s, i) => (
            <li key={s.name} className="frame">
              <h3 className="step-name">
                <span className="step-n">{i + 1}</span>
                <span>
                  <span className="geez" lang="am">
                    {s.geez}
                  </span>
                  <span className="lat">{s.name}</span>
                </span>
              </h3>
              <div>
                <p className="how">{s.what}</p>
                <p className="sum">
                  <span className="expr">{s.working}</span>
                  <span className={s.feast ? 'res is-feast' : 'res'}>
                    {s.result}
                    {s.detail && <small>{s.detail}</small>}
                  </span>
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="frame answer">
          <h2>In {b.year}</h2>
          <div className="read">
            <p className="first">
              The Fast of Nineveh begins on {b.nineveh.monthName} {b.nineveh.day} and Fasika falls on{' '}
              {b.fasika.monthName} {b.fasika.day}, which is {formatGregorian(b.fasika.gregorian)}.
            </p>
          </div>
        </div>
      </section>

      {follows.length > 0 && (
        <section className="passage" aria-labelledby="follows-h">
          <div className="frame">
            <div>
              <h2 id="follows-h">What follows from Nineveh</h2>
              <p className="key">
                Every movable fast and feast is a fixed number of days after the Fast of Nineveh begins.
              </p>
            </div>
            <div>
              <DaysAfter dates={follows.map((o) => ({ id: o.id, days: o.days, feast: isFeast(o) }))} />
              <ul className="entries listed has-side">
                {follows.map((o) => (
                  <DatedEntry
                    key={o.id}
                    day={o.date.day}
                    gregorian={o.date.gregorian}
                    today={today}
                    feast={isFeast(o)}
                    geez={geezName(o.id)}
                    name={o.name}
                    href={`/${o.id}`}
                    lines={[formatBoth(o.date)]}
                    side={
                      o.days === 0 ? (
                        'The starting point'
                      ) : (
                        <>
                          <b>{o.days}</b> days after
                        </>
                      )
                    }
                  />
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

/** A rule from the first day of Nineveh to the last movable date, marked at each one. */
function DaysAfter({ dates }: { dates: { id: string; days: number; feast: boolean }[] }) {
  const last = Math.max(...dates.map((d) => d.days))
  // The two ends and Fasika keep their figures. Any other gives way when it would touch one already written.
  const room = last / 12
  const written = dates.filter((d) => d.days === 0 || d.days === last || d.id === 'fasika')
  for (const d of dates) if (written.every((w) => Math.abs(w.days - d.days) >= room)) written.push(d)

  return (
    <div
      className="span"
      role="img"
      aria-label={`A rule of the ${last} days from the first day of the Fast of Nineveh to the last movable date, marked at each fast and feast.`}
      style={{ '--len': last } as CSSProperties}
    >
      {dates.map((d) => (
        <i
          key={d.id}
          className={[d.feast && 'is-feast', d.id === 'fasika' && 'is-fasika'].filter(Boolean).join(' ')}
          style={{ '--n': d.days } as CSSProperties}
        />
      ))}
      {written.map((d) => (
        <b
          key={d.id}
          className={d.id === 'fasika' ? 'is-fasika' : d.days === 0 ? 'first' : d.days === last ? 'last' : undefined}
          style={{ '--n': d.days } as CSSProperties}
        >
          {d.days}
        </b>
      ))}
    </div>
  )
}

/** The ten steps, each with this year's numbers. Nothing is calculated here: the values are the API's. */
function steps(b: BahireHasab): Step[] {
  const metqiWeekday = formatGregorian(b.bealeMetqi.gregorian).split(',')[0]

  return [
    {
      geez: 'ዓመተ ዓለም',
      name: 'Amete Alem',
      what: 'The year of the world: the Ethiopian year plus 5,500.',
      working: `${b.year} + 5,500`,
      result: b.ameteAlem.toLocaleString('en-US'),
    },
    {
      geez: 'ወንጌላዊ',
      name: 'Evangelist',
      what: 'Each year belongs to one of the four Evangelists in turn. Divide Amete Alem by 4: a remainder of 1 is Matthew, 2 is Mark, 3 is Luke and 0 is John. The year of Luke is the leap year.',
      working: (
        <>
          <b>{b.ameteAlem.toLocaleString('en-US')}</b> ÷ 4, the remainder
        </>
      ),
      result: b.evangelist,
    },
    {
      geez: 'ወንበር',
      name: 'Wenber',
      what: 'The number Abekte and Metqi are worked out from: the remainder after dividing Amete Alem, less 1, by 19. The 1 is the current year, which has begun but is not complete.',
      working: (
        <>
          (<b>{b.ameteAlem.toLocaleString('en-US')}</b> − 1) ÷ 19, the remainder
        </>
      ),
      result: String(b.wenber),
    },
    {
      geez: 'አበቅቴ',
      name: 'Abekte',
      what: 'The days left over between the sun’s year and the moon’s, 11 more each year: Wenber times 11, then the remainder after dividing by 30.',
      working: (
        <>
          <b>{b.wenber}</b> × 11, then ÷ 30, the remainder
        </>
      ),
      result: String(b.abekte),
    },
    {
      geez: 'መጥቅዕ',
      name: 'Metqi',
      what: 'Wenber times 19, then the remainder after dividing by 30. When the remainder is 0, Beale Metqi is Meskerem 30, so it is written here as 30. Abekte and Metqi always add up to 30.',
      working: (
        <>
          <b>{b.wenber}</b> × 19, then ÷ 30, the remainder
        </>
      ),
      result: String(b.metqi),
    },
    {
      geez: 'በዓለ መጥቅዕ',
      name: 'Beale Metqi',
      what: 'The feast of Metqi. If Metqi is more than 14 it is that day of Meskerem. Otherwise it is that day of Tikimt.',
      working: (
        <>
          Metqi is <b>{b.metqi}</b>, so day {b.metqi} of {b.bealeMetqi.monthName}
        </>
      ),
      result: `${b.bealeMetqi.monthName} ${b.bealeMetqi.day}`,
      detail: formatGregorian(b.bealeMetqi.gregorian),
    },
    {
      geez: 'ተውሳክ',
      name: 'Tewsak',
      what: 'A fixed number for the weekday of Beale Metqi: Sunday 7, Monday 6, Tuesday 5, Wednesday 4, Thursday 3, Friday 2, Saturday 8.',
      working: (
        <>
          Beale Metqi is a <b>{metqiWeekday}</b>
        </>
      ),
      result: String(b.tewsak),
    },
    {
      geez: 'መባጃ ሐመር',
      name: 'Mebaja Hamer',
      what: 'Metqi plus Tewsak. If the sum is more than 30, take away 30.',
      working: (
        <>
          <b>{b.metqi}</b> + <b>{b.tewsak}</b>
        </>
      ),
      result: String(b.mebajaHamer),
    },
    {
      geez: 'ጾመ ነነዌ',
      name: 'Nineveh',
      what: 'The Fast of Nineveh begins on that day of Tir when Beale Metqi was in Meskerem, or of Yekatit when it was in Tikimt or when the sum passed 30.',
      working: (
        <>
          Day <b>{b.mebajaHamer}</b> of {b.nineveh.monthName}
        </>
      ),
      result: `${b.nineveh.monthName} ${b.nineveh.day}`,
      detail: formatGregorian(b.nineveh.gregorian),
    },
    {
      geez: 'ፋሲካ',
      name: 'Fasika',
      what: 'Easter: 69 days after the Fast of Nineveh begins.',
      working: (
        <>
          <b>Nineveh</b> + 69 days
        </>
      ),
      result: `${b.fasika.monthName} ${b.fasika.day}`,
      detail: formatGregorian(b.fasika.gregorian),
      feast: true,
    },
  ]
}
