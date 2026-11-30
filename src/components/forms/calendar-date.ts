/** Calendar math uses UTC fields throughout. The value submitted by the form is always a date-only string. */
function fromParts(year: number, month: number, day: number) {
  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day)
  return date
}

function isoDate(date: Date) {
  return [String(date.getUTCFullYear()).padStart(4, '0'), String(date.getUTCMonth() + 1).padStart(2, '0'), String(date.getUTCDate()).padStart(2, '0')].join('-')
}

export function calendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  if (year < 1) return null
  const result = fromParts(year, month, day)
  return isoDate(result) === value ? result : null
}

export function localToday(date: Date) {
  return isoDate(fromParts(date.getFullYear(), date.getMonth() + 1, date.getDate()))
}

export function moveDate(value: string, delta: number, unit: 'days' | 'months') {
  const date = calendarDate(value)
  if (!date) return value
  if (unit === 'days') {
    date.setUTCDate(date.getUTCDate() + delta)
  } else {
    const day = date.getUTCDate()
    date.setUTCDate(1)
    date.setUTCMonth(date.getUTCMonth() + delta)
    const lastDay = fromParts(date.getUTCFullYear(), date.getUTCMonth() + 2, 0).getUTCDate()
    date.setUTCDate(Math.min(day, lastDay))
  }
  if (date.getUTCFullYear() < 1) return '0001-01-01'
  if (date.getUTCFullYear() > 9999) return '9999-12-31'
  return isoDate(date)
}

export function monthGrid(value: string, { adjacent = false, fixedWeeks = false } = {}) {
  const first = calendarDate(value.slice(0, 7) + '-01')
  if (!first) return []
  const year = first.getUTCFullYear()
  const month = first.getUTCMonth() + 1
  const offset = first.getUTCDay()
  const count = fromParts(year, month + 1, 0).getUTCDate()
  return Array.from({ length: fixedWeeks ? 42 : Math.ceil((offset + count) / 7) * 7 }, (_, index) => {
    const day = index - offset + 1
    if (!adjacent && (day < 1 || day > count)) return ''
    const date = fromParts(year, month, day)
    return date.getUTCFullYear() < 1 || date.getUTCFullYear() > 9999 ? '' : isoDate(date)
  })
}

export function withinBounds(value: string, min: string, max: string) {
  return value >= min && value <= max
}

export function clampDate(value: string, min: string, max: string) {
  return value < min ? min : value > max ? max : value
}
