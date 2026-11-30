import { useId, useState, type ComponentProps } from 'react'
import { useLocale } from '../../locale'
import { calendarDate } from './calendar-date'
import { DatePicker } from './date-picker'
import { CalendarPanel, PickerPopover } from './picker-calendar'

export type DateRange = { start: string; end: string }
type Layout = 'fields' | 'range' | 'split'
type RangePickerProps = Pick<ComponentProps<typeof DatePicker>, 'name' | 'label' | 'required' | 'disabled' | 'min' | 'max'> & {
  startLabel: string
  endLabel: string
  value: DateRange
  onValueChange: (range: DateRange) => void
  /** Existing paired fields, one calendar for both endpoints, or independent start and end calendars. */
  layout?: Layout
  clearable?: boolean
}
const messages = {
  ko: { missing: '시작일과 종료일을 모두 선택하세요.', invalid: '선택 가능한 기간을 확인하세요.' },
  en: { missing: 'Choose both a start and an end date.', invalid: 'Choose a range within the available dates.' },
  ja: { missing: '開始日と終了日を選択してください。', invalid: '選択できる期間を確認してください。' },
}

function orderedRange(first: string, second: string): DateRange {
  return first <= second ? { start: first, end: second } : { start: second, end: first }
}

function RangeSelection({ name, startLabel, endLabel, value, min, max, layout, onCommit, close }:
  Pick<RangePickerProps, 'name' | 'startLabel' | 'endLabel' | 'value' | 'min' | 'max'> & {
    layout: 'range' | 'split'; onCommit: (value: DateRange) => void; close: () => void
  }) {
  const [draft, setDraft] = useState(value)
  const [previewDay, setPreviewDay] = useState('')

  if (layout === 'split') {
    function pick(side: keyof DateRange, date: string) {
      const next = side === 'start' && draft.end && date > draft.end
        ? { start: date, end: '' } : { ...draft, [side]: date }
      setDraft(next)
      if (next.start && next.end) {
        onCommit(next)
        if (side === 'end') close()
      }
    }
    return <div className="flex flex-col sm:flex-row" data-testid={'date-' + name + '-split'}>
      {(['start', 'end'] as const).map(side => {
        const isStart = side === 'start'
        const title = isStart ? startLabel : endLabel
        return <section key={side} aria-label={title} className="min-w-0 not-first:border-t sm:not-first:border-s sm:not-first:border-t-0">
          <h3 className="px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground">{title}</h3>
          <CalendarPanel name={name + '-' + side} selected={draft[side]}
            initialDate={draft[side] || draft.start || undefined}
            min={isStart ? min : (draft.start && (!min || min < draft.start) ? draft.start : min)} max={max}
            fixedWeeks autoFocus={isStart} onSelect={date => pick(side, date)} />
        </section>
      })}
    </div>
  }

  const choosingEnd = !!draft.start && !draft.end
  const highlighted = choosingEnd && previewDay ? orderedRange(draft.start, previewDay) : draft
  return <CalendarPanel name={name} initialDate={value.start || value.end || undefined}
    min={min} max={max} selected={highlighted} onPreview={choosingEnd ? setPreviewDay : undefined}
    onSelect={date => {
      if (choosingEnd) {
        onCommit(orderedRange(draft.start, date))
        close()
      } else {
        setDraft({ start: date, end: '' })
        setPreviewDay('')
      }
    }} />
}

export function DateRangePicker({ name, label, startLabel, endLabel, value, onValueChange, min, max, required, disabled,
  layout = 'fields', clearable = true }: RangePickerProps) {
  const text = messages[useLocale()]
  const fieldId = useId()
  const [attempted, setAttempted] = useState(false)
  const startMax = value.end && (!max || value.end < max) ? value.end : max
  const endMin = value.start && (!min || value.start > min) ? value.start : min

  if (layout === 'fields') {
    return <fieldset disabled={disabled} className="grid min-w-0 gap-3">
      <legend className="mb-2 font-semibold">{label}</legend>
      <div className="grid gap-3 lg:grid-cols-2">
        <DatePicker name={name + '-start'} label={startLabel} value={value.start} min={min} max={startMax}
          required={required} disabled={disabled} clearable={clearable} onValueChange={start => onValueChange({ ...value, start })} />
        <DatePicker name={name + '-end'} label={endLabel} value={value.end} min={endMin} max={max}
          required={required} disabled={disabled} clearable={clearable} onValueChange={end => onValueChange({ ...value, end })} />
      </div>
    </fieldset>
  }

  const incomplete = !value.start || !value.end
  const invalid = [value.start, value.end].some(date => date && (!calendarDate(date) || (min && date < min) || (max && date > max)))
    || (!!value.start && !!value.end && value.start > value.end)
  const missing = incomplete && (required || !!value.start || !!value.end)
  const error = invalid ? text.invalid : missing ? text.missing : undefined
  const formInputs = (['start', 'end'] as const).map(side => <input
    key={side + value[side]} type="date" className="sr-only" tabIndex={-1} name={name + '-' + side}
    aria-label={side === 'start' ? startLabel : endLabel} data-testid={'form-' + name + '-' + side + '-input'}
    defaultValue={value[side]} min={side === 'start' ? min : endMin} max={side === 'start' ? startMax : max}
    required={required} disabled={disabled} ref={input => { input?.setCustomValidity(error ?? '') }}
    onInvalid={() => setAttempted(true)} onFocus={event => event.currentTarget.ownerDocument.getElementById(fieldId)?.focus()} />)

  return <PickerPopover name={name} fieldId={fieldId} label={label} required={required} disabled={disabled}
    error={(invalid || attempted) && !disabled ? error : undefined} formInputs={formInputs}
    placeholder="YYYY-MM-DD ~ YYYY-MM-DD" displayValue={incomplete ? '' : value.start + ' ~ ' + value.end}
    onClear={clearable && (value.start || value.end) ? () => onValueChange({ start: '', end: '' }) : undefined}>
    {close => <RangeSelection name={name} startLabel={startLabel} endLabel={endLabel} value={value}
      min={min} max={max} layout={layout} onCommit={onValueChange} close={close} />}
  </PickerPopover>
}
