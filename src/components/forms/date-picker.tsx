import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type KeyboardEvent } from 'react'
import { Icon } from '@iconify/react'
import calendar from '@iconify-icons/material-symbols/calendar-month-outline'
import close from '@iconify-icons/material-symbols/close'
import previous from '@iconify-icons/material-symbols/chevron-left'
import next from '@iconify-icons/material-symbols/chevron-right'
import { useLocale } from '../../locale'
import { AdaptiveDialog } from '../layout/adaptive-dialog'
import { Button } from '../ui/button'
import { TextField } from './fields'
import { calendarDate, clampDate, localToday, monthGrid, moveDate, withinBounds } from './calendar-date'

const labels = {
  ko: { open: '달력 열기', clear: '날짜 지우기', close: '닫기', prev: '이전 달', next: '다음 달', today: '오늘', invalid: '선택 가능한 범위의 날짜를 입력하세요.' },
  en: { open: 'Open calendar', clear: 'Clear date', close: 'Close', prev: 'Previous month', next: 'Next month', today: 'Today', invalid: 'Enter a date within the available range.' },
  ja: { open: 'カレンダーを開く', clear: '日付を消去', close: '閉じる', prev: '前の月', next: '次の月', today: '今日', invalid: '選択可能な範囲の日付を入力してください。' },
}

type DatePickerProps = Omit<ComponentProps<typeof TextField>, 'value' | 'defaultValue' | 'type' | 'onChange' | 'min' | 'max' | 'step'> & {
  name: string
  value: string
  onValueChange: (value: string) => void
  min?: string
  max?: string
}

export function DatePicker({ name, label, value, onValueChange, min = '0001-01-01', max = '9999-12-31', disabled, readOnly, error, ...input }: DatePickerProps) {
  const locale = useLocale()
  const copy = labels[locale]
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState('')
  const dayButton = useRef<HTMLButtonElement>(null)
  const moveFocus = useRef(false)
  const headingId = useId()
  const today = localToday(new Date())
  const month = cursor.slice(0, 7)
  const days = monthGrid(cursor)
  const date = calendarDate(cursor)
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const dayFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })
  const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' })
  const nextMonth = (amount: number) => clampDate(moveDate(cursor, amount, 'months'), min, max)

  useLayoutEffect(() => {
    if (open && moveFocus.current) {
      dayButton.current?.focus()
      moveFocus.current = false
    }
  }, [open, cursor])

  function openCalendar() {
    setCursor(clampDate(calendarDate(value) ? value : today, min, max))
    moveFocus.current = true
    setOpen(true)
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
    moveFocus.current = true
    setCursor(bounded)
  }

  function select(day: string) {
    onValueChange(day)
    setOpen(false)
  }

  const weeks = Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7))
  const dayError = value && (!calendarDate(value) || !withinBounds(value, min, max)) ? copy.invalid : undefined
  return (
    <div className="grid min-w-0 gap-2">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <TextField {...input} name={name} type="date" label={label} value={value} error={error ?? dayError}
          min={min} max={max} disabled={disabled} readOnly={readOnly} lang={locale}
          className="[&::-webkit-calendar-picker-indicator]:hidden" onChange={event => onValueChange(event.currentTarget.value)} />
        <div className="mt-7 flex gap-1">
          <Button variant="outline" size="icon" className="size-11" disabled={disabled || readOnly || !value}
            aria-label={copy.clear + ' · ' + label} title={copy.clear} data-testid={'date-' + name + '-clear'} onClick={() => onValueChange('')}><Icon icon={close} /></Button>
          <Button variant="outline" size="icon" className="size-11" disabled={disabled || readOnly || min > max} aria-haspopup="dialog"
            aria-label={copy.open + ' · ' + label} title={copy.open} data-testid={'date-' + name + '-open'} onClick={openCalendar}><Icon icon={calendar} /></Button>
        </div>
      </div>
      <AdaptiveDialog open={open} onOpenChange={setOpen} title={label} closeLabel={copy.close}>
        {date && <div className="grid gap-3">
          <div className="flex items-center justify-between gap-3">
            <Button variant="outline" size="icon" aria-label={copy.prev} data-testid={'date-' + name + '-previous'}
              disabled={nextMonth(-1).slice(0,7) === month} onClick={() => setCursor(nextMonth(-1))}><Icon icon={previous} /></Button>
            <h3 id={headingId} aria-live="polite" className="font-semibold">{monthFormat.format(date)}</h3>
            <Button variant="outline" size="icon" aria-label={copy.next} data-testid={'date-' + name + '-next'}
              disabled={nextMonth(1).slice(0,7) === month} onClick={() => setCursor(nextMonth(1))}><Icon icon={next} /></Button>
          </div>
          <table role="grid" aria-labelledby={headingId} className="w-full table-fixed border-separate border-spacing-0.5 text-center">
            <thead><tr>{Array.from({ length: 7 }, (_, i) => <th key={i} scope="col" className="py-1 text-xs text-muted-foreground">{weekdayFormat.format(Date.UTC(2026, 0, 4 + i))}</th>)}</tr></thead>
            <tbody>{weeks.map((week, row) => <tr key={row}>{week.map((day, col) =>
              <td key={col} aria-selected={day ? day === value : undefined}>{day && <Button
                variant={day === value ? 'default' : 'outline'} size="sm" className="h-9 w-full px-0 tabular-nums"
                ref={day === cursor ? dayButton : undefined} tabIndex={day === cursor ? 0 : -1} disabled={!withinBounds(day, min, max)}
                aria-label={dayFormat.format(Date.parse(day))} aria-current={day === today ? 'date' : undefined}
                data-testid={'date-' + name + '-select-' + day} onKeyDown={event => keyboard(event, day, col)} onClick={() => select(day)}>{Number(day.slice(-2))}</Button>}</td>)}</tr>)}</tbody>
          </table>
          <div className="flex justify-end">
            <Button size="sm" variant="outline" disabled={!withinBounds(today, min, max)} data-testid={'date-' + name + '-today'} onClick={() => select(today)}>{copy.today}</Button>
          </div>
        </div>}
      </AdaptiveDialog>
    </div>
  )
}

export type DateRange = { start: string; end: string }

export function DateRangePicker({ name, label, startLabel, endLabel, value, onValueChange, min, max, required, disabled }: {
  name: string; label: string; startLabel: string; endLabel: string; value: DateRange; onValueChange: (range: DateRange) => void
} & Pick<DatePickerProps, 'min' | 'max' | 'required' | 'disabled'>) {
  const startMax = value.end && (!max || value.end < max) ? value.end : max
  const endMin = value.start && (!min || value.start > min) ? value.start : min
  return <fieldset disabled={disabled} className="grid min-w-0 gap-3">
    <legend className="mb-2 font-semibold">{label}</legend>
    <div className="grid gap-3 lg:grid-cols-2">
      <DatePicker name={name + '-start'} label={startLabel} value={value.start} min={min} max={startMax} required={required} disabled={disabled}
        onValueChange={start => onValueChange({ ...value, start })} />
      <DatePicker name={name + '-end'} label={endLabel} value={value.end} min={endMin} max={max} required={required} disabled={disabled}
        onValueChange={end => onValueChange({ ...value, end })} />
    </div>
  </fieldset>
}
