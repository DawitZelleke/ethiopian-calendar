/**
 * A fast counted by hand: tally marks in fives, four strokes and a strike across them.
 * Days kept are ink, today is red, and days still to come are faint.
 */
export function Tally({ day, total }: { day: number; total: number }) {
  const fives = Array.from({ length: Math.ceil(total / 5) }, (_, g) =>
    [1, 2, 3, 4, 5].map((k) => g * 5 + k).filter((n) => n <= total),
  )

  return (
    <div className="tally" role="img" aria-label={`Day ${day} of ${total}`}>
      {fives.map((five) => (
        <span key={five[0]}>
          {five.map((n) => (
            <i key={n} className={[n % 5 === 0 && 'strike', n === day ? 'now' : n > day && 'to'].filter(Boolean).join(' ')} />
          ))}
        </span>
      ))}
    </div>
  )
}
