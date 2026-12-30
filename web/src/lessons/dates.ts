import { useEffect, useState } from 'react'
import { fetchDay, type EthiopianDate } from '../api'

// A lesson is filed under its Gregorian date. Its day box needs the Ethiopian date,
// which only the API works out, so each date is asked for once and kept.
const known = new Map<string, EthiopianDate>()

/** The Ethiopian date of each Gregorian date (yyyy-MM-dd), filled in as the API answers. */
export function useEthiopianDates(isoDates: string[]): Record<string, EthiopianDate> {
  const key = isoDates.join(',')
  const [, setLoaded] = useState(0)

  useEffect(() => {
    let live = true
    const missing = key.split(',').filter((d) => d && !known.has(d))
    if (missing.length === 0) return
    Promise.all(missing.map((d) => fetchDay(d).then((day) => known.set(d, day.date)))).then(
      () => live && setLoaded((n) => n + 1),
      () => {}, // Without an answer the box shows the Western date alone.
    )
    return () => {
      live = false
    }
  }, [key])

  return Object.fromEntries(isoDates.flatMap((d) => (known.has(d) ? [[d, known.get(d)!]] : [])))
}
