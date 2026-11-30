import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Icon } from '@iconify/react'
import previous from '@iconify-icons/material-symbols/chevron-left'
import next from '@iconify-icons/material-symbols/chevron-right'
import earlier from '@iconify-icons/material-symbols/keyboard-double-arrow-left'
import later from '@iconify-icons/material-symbols/keyboard-double-arrow-right'
import { useLocale } from '../../locale'
import { calendarDate, clampDate, localToday, monthGrid, moveDate, withinBounds } from './calendar-date'
import styles from './picker-calendar.module.css'

const labels = {
  ko: { previous: '이전 달', next: '다음 달', previousYear: '이전 해', nextYear: '다음 해', previousPage: '이전 12년', nextPage: '다음 12년', year: '연도 고르기', month: '월 고르기', today: '오늘' },
  en: { previous: 'Previous month', next: 'Next month', previousYear: 'Previous year', nextYear: 'Next year', previousPage: 'Previous 12 years', nextPage: 'Next 12 years', year: 'Choose year', month: 'Choose month', today: 'Today' },
  ja: { previous: '前の月', next: '次の月', previousYear: '前年', nextYear: '翌年', previousPage: '前の12年', nextPage: '次の12年', year: '年を選択', month: '月を選択', today: '今日' },
}

type CalendarView = 'day' | 'month' | 'year'
interface CalendarPanelProps {
  name: string
  initialDate?: string
  selected?: string | { start: string; end: string }
  min?: string
  max?: string
  onSelect: (date: string) => void
  onPreview?: (date: string) => void
  showToday?: boolean
  fixedWeeks?: boolean
  autoFocus?: boolean
}

const pageOf = (year: number) => Math.floor(year / 12) * 12
const yearText = (year: number) => String(year).padStart(4, '0')

export function CalendarPanel({ name, initialDate, selected = '', min = '0001-01-01', max = '9999-12-31',
  onSelect, onPreview, showToday = true, fixedWeeks = false, autoFocus = true }: CalendarPanelProps) {
  const locale = useLocale()
  const copy = labels[locale]
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<string | null>(autoFocus ? 'day' : null)
  const [today] = useState(() => localToday(new Date()))
  const first = typeof selected === 'string' ? selected : selected.start
  const last = typeof selected === 'string' ? selected : selected.end
  const [position, setPosition] = useState(() => [initialDate, first].find(value => value && calendarDate(value)) ?? today)
  const cursor = clampDate(position, min, max)
  const date = calendarDate(cursor) ?? calendarDate(today)!
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth() + 1
  const [view, setView] = useState<CalendarView>('day')
  const [yearPage, setYearPage] = useState(() => pageOf(year))
  const prefix = 'date-' + name + '-'
  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })
  const monthFormat = format({ month: 'long' })
  const dayFormat = format({ dateStyle: 'full' })
  const weekFormat = format({ weekday: 'narrow' })
  const monthLabel = monthFormat.format(date)
  const yearLabel = format({ year: 'numeric' }).format(date)
  const heading = format({ month: 'long', year: 'numeric' }).format(date)
  const initialMonth = cursor.slice(0, 7)
  const range = typeof selected !== 'string'
  const days = monthGrid(cursor, { adjacent: true, fixedWeeks })

  useLayoutEffect(() => {
    const focus = pendingFocus.current
    if (!focus) return
    pendingFocus.current = null
    const button = root.current?.querySelector<HTMLButtonElement>('[data-focus="' + focus + '"]:not(:disabled)')
    button?.focus({ preventScroll: true })
  }, [view, cursor, yearPage])

  function changeView(nextView: CalendarView) {
    if (nextView === 'year') setYearPage(pageOf(year))
    pendingFocus.current = nextView === 'day' ? 'heading-month' : 'period'
    setView(nextView)
  }

  function keyboard(event: KeyboardEvent<HTMLButtonElement>, day: string, column: number) {
    let target: string
    switch (event.key) {
      case 'ArrowLeft': target = moveDate(day, -1, 'days'); break
      case 'ArrowRight': target = moveDate(day, 1, 'days'); break
      case 'ArrowUp': target = moveDate(day, -7, 'days'); break
      case 'ArrowDown': target = moveDate(day, 7, 'days'); break
      case 'Home': target = moveDate(day, -column, 'days'); break
      case 'End': target = moveDate(day, 6 - column, 'days'); break
      case 'PageUp': target = moveDate(day, event.shiftKey ? -12 : -1, 'months'); break
      case 'PageDown': target = moveDate(day, event.shiftKey ? 12 : 1, 'months'); break
      default: return
    }
    event.preventDefault()
    const bounded = clampDate(target, min, max)
    if (bounded === cursor) return
    pendingFocus.current = 'day'
    setPosition(bounded)
  }

  function nav(direction: -1 | 1, size: 'month' | 'year' | 'page') {
    const forward = direction > 0
    const target = clampDate(moveDate(cursor, direction * (size === 'month' ? 1 : 12), 'months'), min, max)
    const nextPage = yearPage + direction * 12
    const disabled = size === 'page'
      ? nextPage + 11 < Number(min.slice(0, 4)) || nextPage > Number(max.slice(0, 4))
      : target.slice(0, size === 'month' ? 7 : 4) === cursor.slice(0, size === 'month' ? 7 : 4)
    const label = size === 'month' ? (forward ? copy.next : copy.previous) : size === 'year' ? (forward ? copy.nextYear : copy.previousYear) : (forward ? copy.nextPage : copy.previousPage)
    const icon = size === 'month' ? (forward ? next : previous) : (forward ? later : earlier)
    return <button type="button" className={styles.nav} aria-label={label} title={label} disabled={disabled}
      data-testid={prefix + (forward ? 'next' : 'previous') + (size === 'month' ? '' : '-' + size)}
      onClick={() => { if (size === 'page') setYearPage(nextPage); else setPosition(target) }}><Icon icon={icon} aria-hidden="true" /></button>
  }

  function headingPart(part: 'year' | 'month') {
    const label = part === 'year' ? yearLabel : monthLabel
    return <button key={part} type="button" className={styles.heading} aria-label={label + ' · ' + copy[part]}
      data-focus={'heading-' + part} data-testid={prefix + 'choose-' + part} onClick={() => changeView(part)}>{label}</button>
  }

  function choosePeriod(value: number) {
    const target = view === 'year' ? moveDate(cursor, (value - year) * 12, 'months') : yearText(year) + '-' + String(value).padStart(2, '0') + '-01'
    setPosition(clampDate(target, min, max))
    changeView(view === 'year' ? 'month' : 'day')
  }

  return <div ref={root} className={styles.calendar} onPointerLeave={() => onPreview?.('')} data-view={view}>
    <span className="sr-only" id={id} aria-live="polite">{heading}</span>
    <div className={styles.header}>
      <div>{nav(-1, view === 'year' ? 'page' : 'year')}{view === 'day' && nav(-1, 'month')}</div>
      <div>{view === 'year' ? <span className={styles.pageTitle} aria-live="polite">{Math.max(1, yearPage)} – {Math.min(9999, yearPage + 11)}</span>
        : view === 'month' ? headingPart('year') : (locale === 'en' ? ['month', 'year'] as const : ['year', 'month'] as const).map(headingPart)}</div>
      <div>{view === 'day' && nav(1, 'month')}{nav(1, view === 'year' ? 'page' : 'year')}</div>
    </div>
    {view === 'day' ? <table role="grid" aria-labelledby={id} className={styles.grid}>
      <thead><tr>{Array.from({ length: 7 }, (_, index) => <th key={index} scope="col">{weekFormat.format(Date.UTC(2026, 0, 4 + index))}</th>)}</tr></thead>
      <tbody>{Array.from({ length: days.length / 7 }, (_, row) => <tr key={row}>
        {days.slice(row * 7, row * 7 + 7).map((day, column) => {
          const inside = range && !!first && !!last && day > first && day < last
          const end = !!day && (day === first || day === last)
          return <td key={column} aria-selected={end || inside} data-range={inside ? 'middle' : undefined}>
            {day && <button type="button" className={styles.day} tabIndex={day === cursor ? 0 : -1} disabled={!withinBounds(day, min, max)}
              data-outside={day.slice(0, 7) !== initialMonth || undefined} data-selected={end || undefined}
              data-today={day === today || undefined} aria-current={day === today ? 'date' : undefined}
              aria-label={dayFormat.format(calendarDate(day)!)} data-testid={prefix + 'select-' + day} data-focus={day === cursor ? 'day' : undefined}
              onKeyDown={event => keyboard(event, day, column)} onPointerEnter={() => onPreview?.(day)} onFocus={() => onPreview?.(day)}
              onClick={() => { setPosition(day); onSelect(day) }}>{Number(day.slice(-2))}</button>}
          </td>
        })}
      </tr>)}</tbody>
    </table> : <div role="group" aria-label={copy[view]} className={styles.periods}>
      {Array.from({ length: 12 }, (_, index) => {
        const value = view === 'year' ? yearPage + index : index + 1
        if (view === 'year' && (value < 1 || value > 9999)) return <span key={index} />
        const monthDate = yearText(year) + '-' + String(value).padStart(2, '0') + '-01'
        const period = view === 'year' ? yearText(value) : monthDate.slice(0, 7)
        const label = view === 'year' ? String(value) : monthFormat.format(calendarDate(monthDate)!)
        const disabled = period < min.slice(0, period.length) || period > max.slice(0, period.length)
        return <button type="button" key={index} disabled={disabled} className={styles.period}
          aria-pressed={!!first && first.startsWith(period)} data-today={today.startsWith(period) || undefined}
          data-focus={value === (view === 'year' ? year : month) ? 'period' : undefined}
          data-testid={prefix + view + '-' + value} onClick={() => choosePeriod(value)}>{label}</button>
      })}
    </div>}
    {showToday && view === 'day' && <div className={styles.footer}><button type="button" className={styles.today}
      disabled={!withinBounds(today, min, max)} data-testid={prefix + 'today'} onClick={() => { setPosition(today); onSelect(today) }}>{copy.today}</button></div>}
  </div>
}
