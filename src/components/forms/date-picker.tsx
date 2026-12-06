import { useId, type ComponentProps } from 'react'
import { useLocale } from '../../locale'
import { cn } from '../../lib/utils'
import type { TextField } from './fields'
import { calendarDate, withinBounds } from './calendar-date'
import { PickerPopover, CalendarPanel } from './picker-calendar'
import styles from './picker-calendar.module.css'

const invalidDate = {
  ko: '선택 가능한 범위의 날짜를 입력하세요.',
  en: 'Enter a date within the available range.',
  ja: '選択可能な範囲の日付を入力してください。',
}

type DatePickerProps = Omit<ComponentProps<typeof TextField>, 'value' | 'defaultValue' | 'type' | 'onChange' | 'min' | 'max' | 'step'> & {
  name: string
  value: string
  onValueChange: (value: string) => void
  min?: string
  max?: string
  clearable?: boolean
}

export function DatePicker({ name, label, value, onValueChange, min = '0001-01-01', max = '9999-12-31', disabled, readOnly,
  required, description, error, clearable = true, placeholder = 'YYYY-MM-DD', className, id: suppliedId, ...input }: DatePickerProps) {
  const locale = useLocale()
  const generatedId = useId()
  const id = suppliedId ?? generatedId
  const invalid = value && (!calendarDate(value) || !withinBounds(value, min, max)) ? invalidDate[locale] : undefined
  const field = id + '-button'
  const descriptions = [input['aria-describedby'], description && field + '-help', (error ?? invalid) && field + '-error'].filter(Boolean).join(' ')
  return <PickerPopover name={name} label={label} fieldId={field} className={className} displayValue={value} placeholder={placeholder}
    disabled={disabled || min > max} readOnly={readOnly} required={required} description={description}
    error={error ?? invalid} describedBy={input['aria-describedby']} invalid={input['aria-invalid']}
    onClear={clearable ? () => onValueChange('') : undefined}
    formInputs={<input data-ds-custom data-testid={'form-' + name + '-input'} {...input} name={name} id={id} type="date" value={value} min={min} max={max} required={required}
      readOnly={readOnly} disabled={disabled} lang={locale} aria-label={input['aria-label'] ?? label}
      aria-invalid={error || invalid ? true : input['aria-invalid']} aria-describedby={descriptions || undefined}
      className={cn(styles.nativeInput, className)}
      onChange={event => onValueChange(event.currentTarget.value)} />}>
    {close => <CalendarPanel name={name} selected={value} min={min} max={max}
      onSelect={day => { onValueChange(day); close() }} />}
  </PickerPopover>
}
