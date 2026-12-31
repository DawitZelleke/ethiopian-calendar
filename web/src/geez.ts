// Ge'ez script for month names and numerals. Display only: the dates themselves come from the API.

/**
 * The 13 months, in Ge'ez script and in the API's English spelling.
 * Tahsas is spelled ታኅሣሥ, as in most of the church articles this site cites and in the widget.
 */
const MONTHS = [
  { geez: 'መስከረም', name: 'Meskerem' },
  { geez: 'ጥቅምት', name: 'Tikimt' },
  { geez: 'ኅዳር', name: 'Hidar' },
  { geez: 'ታኅሣሥ', name: 'Tahsas' },
  { geez: 'ጥር', name: 'Tir' },
  { geez: 'የካቲት', name: 'Yekatit' },
  { geez: 'መጋቢት', name: 'Megabit' },
  { geez: 'ሚያዝያ', name: 'Miyazya' },
  { geez: 'ግንቦት', name: 'Ginbot' },
  { geez: 'ሰኔ', name: 'Sene' },
  { geez: 'ሐምሌ', name: 'Hamle' },
  { geez: 'ነሐሴ', name: 'Nehase' },
  { geez: 'ጳጉሜን', name: 'Pagume' },
]

/** The month's name in Ge'ez script, e.g. 4 gives ታኅሣሥ. Months run 1 to 13. */
export function geezMonth(month: number): string {
  return MONTHS[month - 1]?.geez ?? ''
}

/** The month's name in English, e.g. 4 gives Tahsas. */
export function monthName(month: number): string {
  return MONTHS[month - 1]?.name ?? ''
}

const ONES = ['', '፩', '፪', '፫', '፬', '፭', '፮', '፯', '፰', '፱']
const TENS = ['', '፲', '፳', '፴', '፵', '፶', '፷', '፸', '፹', '፺']

/** A day of the month in Ge'ez numerals, e.g. 11 gives ፲፩. Works for 1 to 99. */
export function geezNumeral(n: number): string {
  return TENS[Math.floor(n / 10)] + ONES[n % 10]
}
