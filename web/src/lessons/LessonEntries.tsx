import { DatedEntry } from '../DatedEntry'
import { formatDay, withoutYear } from '../dates'
import type { Lesson } from '.'
import { useEthiopianDates } from './dates'

/** Lessons as dated entries: the day, the lesson's opening line, then the date. With verse, its reference too. */
export function LessonEntries({ lessons, today, verse }: { lessons: Lesson[]; today: string; verse?: boolean }) {
  const dates = useEthiopianDates(lessons.map((l) => l.date))

  return (
    <ul className="entries listed">
      {lessons.map((lesson) => {
        const date = dates[lesson.date]
        return (
          <DatedEntry
            key={lesson.id}
            day={date?.day}
            gregorian={lesson.date}
            today={today}
            name={lesson.hook}
            href={`/lessons/${lesson.id}`}
            lines={[date ? formatDay(date) : withoutYear(lesson.date), verse ? lesson.verse.reference : undefined]}
          />
        )
      })}
    </ul>
  )
}
