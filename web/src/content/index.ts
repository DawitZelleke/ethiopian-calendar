// Written content for each fast and feast. The engine computes the dates;
// these files hold the words. One JSON file per observance, named by its id.

export interface Source {
  title: string
  url?: string
}

export interface Entry {
  id: string
  nameEnglish: string
  nameGeez: string
  transliteration: string
  /** Other names the observance is known by, e.g. "ጾመ ልደት · Tsome Lidet". */
  alsoKnownAs?: string[]
  /** A scripture verse associated with it. */
  verse?: { text: string; translation?: string; reference: string }
  type: 'fast' | 'feast' | 'saints-day'
  movable: boolean
  abstainFrom?: string
  /** One or two sentences, readable aloud in about 10 seconds. */
  whatItIs: string
  whyItMatters: string
  whatPeopleDo: string[]
  sources: Source[]
  review: {
    reviewed: boolean
    reviewedBy?: string
    notes?: string
  }
}

const files = import.meta.glob<Entry>('./*.json', { eager: true, import: 'default' })

export const entries: Record<string, Entry> = Object.fromEntries(
  Object.values(files).map((entry) => [entry.id, entry]),
)

/** Ge'ez names of fasts and feasts that have no written entry yet. */
const UNWRITTEN: Record<string, string> = {
  'tsome-nenewe': 'ጾመ ነነዌ',
  fasika: 'ፋሲካ',
  'bisrate-gabriel': 'ብሥራተ ገብርኤል',
  tsinset: 'በዓለ ፅንሰት',
  'debre-tabor': 'ደብረ ታቦር',
}

/** The name of a fast or feast in Ge'ez, where the site has one. */
export function geezName(id: string): string | undefined {
  return entries[id]?.nameGeez ?? UNWRITTEN[id]
}
