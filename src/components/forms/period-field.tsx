import { useId, useState } from 'react'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { calendarDate, localToday, moveDate } from './calendar-date'
import { CalendarPanel, PickerPopover } from './picker-calendar'
import { TimePanel } from './time-field'
import styles from './picker-calendar.module.css'

type Period = 'month' | 'week' | 'datetime-local'
type PeriodFieldProps = {
  type: Period; name: string; label: string; value: string; onValueChange: (value: string) => void
  min?: string; max?: string; required?: boolean; disabled?: boolean; readOnly?: boolean; description?: string; error?: string
}

const copy = {
  ko: { previous: '이전 해', next: '다음 해' },
  en: { previous: 'Previous year', next: 'Next year' },
  ja: { previous: '前年', next: '翌年' },
}

function weekStart(week: string) {
  if (!/^\d{4}-W\d{2}$/.test(week)) return ''
  const jan4 = week.slice(0, 4) + '-01-04'
  const date = calendarDate(jan4)
  if (!date) return ''
  return moveDate(jan4, (Number(week.slice(6)) - 1) * 7 - (date.getUTCDay() + 6) % 7, 'days')
}

function isoWeek(day: string) {
  const date = calendarDate(day)!
  const weekday = (date.getUTCDay() + 6) % 7
  const year = moveDate(day, 3 - weekday, 'days').slice(0, 4)
  const first = calendarDate(weekStart(year + '-W01'))!
  const week = 1 + Math.floor((date.getTime() - first.getTime()) / 604800000)
  return year + '-W' + String(week).padStart(2, '0')
}

function PeriodPanel({ type, name, value, min, max, choose, close }: Pick<PeriodFieldProps, 'type' | 'name' | 'value' | 'min' | 'max'> & { choose: (value: string) => void; close: () => void }) {
  const locale = useLocale()
  const text = copy[locale]
  const today = localToday(new Date())
  const seed = value || min || (max && max < today ? max : today)
  const [year, setYear] = useState(Number(seed.slice(0, 4)))
  const [day, setDay] = useState(seed.slice(0, 10))
  const allowed = (next: string) => (!min || next >= min) && (!max || next <= max)
  if (type === 'month') {
    const months = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
    return <div className="grid w-72 max-w-full gap-3 p-3">
      <div className="flex items-center justify-between gap-2">
        <Button size="sm" variant="outline" disabled={year <= Number(min?.slice(0, 4) ?? 1)} data-testid={'period-' + name + '-previous'}
          onClick={() => setYear(y => y - 1)}>{text.previous}</Button>
        <strong aria-live="polite">{year}</strong>
        <Button size="sm" variant="outline" disabled={year >= Number(max?.slice(0, 4) ?? 9999)} data-testid={'period-' + name + '-next'}
          onClick={() => setYear(y => y + 1)}>{text.next}</Button>
      </div>
      <div className="grid grid-cols-3 gap-1">{Array.from({ length: 12 }, (_, i) => {
        const option = String(year).padStart(4, '0') + '-' + String(i + 1).padStart(2, '0')
        return <Button key={option} autoFocus={option === seed.slice(0, 7)} size="sm" variant={value === option ? 'default' : 'outline'} aria-pressed={value === option}
          disabled={!allowed(option)} data-testid={'period-' + name + '-select-' + option} onClick={() => choose(option)}>
          {months.format(new Date(Date.UTC(2000, i, 1)))}</Button>
      })}</div>
    </div>
  }
  if (type === 'week') {
    const monday = weekStart(value)
    return <CalendarPanel name={name} initialDate={monday || weekStart(seed) || today}
      selected={monday ? { start: monday, end: moveDate(monday, 6, 'days') } : ''}
      min={min ? weekStart(min) : undefined} max={max ? moveDate(weekStart(max), 6, 'days') : undefined}
      onSelect={selected => choose(isoWeek(selected))} />
  }
  return <div className="grid justify-items-center">
    <CalendarPanel name={name} selected={day} min={min?.slice(0, 10)} max={max?.slice(0, 10)} onSelect={setDay} />
    <TimePanel name={name} autoFocus={false} initial={value.split('T')[1] ?? min?.split('T')[1] ?? '00:00'}
      base={min?.split('T')[1] ?? value.split('T')[1]} min={day === min?.slice(0, 10) ? min.split('T')[1] : undefined}
      max={day === max?.slice(0, 10) ? max.split('T')[1] : undefined}
      commit={time => choose(day + 'T' + time)} close={close} />
  </div>
}

export function PeriodField({ name, label, type, value, onValueChange, min, max, required, disabled, readOnly, description, error }: PeriodFieldProps) {
  const id = useId()
  return <PickerPopover name={name} fieldId={id} label={label} displayValue={value.replace('T', ' ')}
    placeholder={{ month: 'YYYY-MM', week: 'YYYY-Www', 'datetime-local': 'YYYY-MM-DD HH:mm' }[type]}
    required={required} disabled={disabled} readOnly={readOnly} description={description} error={error}
    onClear={() => onValueChange('')} formInputs={<input type={type} name={name} value={value} min={min} max={max}
      readOnly={readOnly} disabled={disabled} required={required} aria-label={label} aria-invalid={error ? true : undefined}
      aria-describedby={[description && id + '-help', error && id + '-error'].filter(Boolean).join(' ') || undefined}
      data-ds-custom className={styles.nativeInput} data-testid={'form-' + name + '-input'} onChange={e => onValueChange(e.target.value)} />}>
    {close => <PeriodPanel type={type} name={name} value={value} min={min} max={max} close={close} choose={next => { onValueChange(next); close() }} />}
  </PickerPopover>
}
