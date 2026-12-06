import { useEffect, useId, useImperativeHandle, useRef, useState, useMemo, type ComponentProps } from 'react'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { cn } from '../../lib/utils'
import { PickerPopover } from './picker-calendar'
import { SelectField, type TextField } from './fields'
import styles from './picker-calendar.module.css'

const copy = {
  ko: { hour: '시', minute: '분', second: '초', fraction: '밀리초', cancel: '취소', apply: '적용', unavailable: '허용된 범위와 간격에 맞는 시간을 선택하세요.' },
  en: { hour: 'Hour', minute: 'Minute', second: 'Second', fraction: 'Milliseconds', cancel: 'Cancel', apply: 'Apply', unavailable: 'Choose a time within the allowed range and step.' },
  ja: { hour: '時', minute: '分', second: '秒', fraction: 'ミリ秒', cancel: 'キャンセル', apply: '適用', unavailable: '指定された範囲と間隔に合う時刻を選んでください。' },
}

const pad = (value: number) => String(value).padStart(2, '0')

export function TimePanel({ initial, min = '', max = '', stepValue = '', base = '', name, commit, close, autoFocus = true }: {
  initial: string; min?: string; max?: string; stepValue?: string; base?: string; name: string; autoFocus?: boolean
  commit: (value: string) => void; close: () => void
}) {
  const text = copy[useLocale()]
  const seed = initial || min || '00:00'
  const [hour, setHour] = useState(seed.slice(0, 2))
  const [minute, setMinute] = useState(seed.slice(3, 5))
  const [second, setSecond] = useState(seed.slice(6, 8) || '00')
  const [fraction, setFraction] = useState((seed.split('.')[1] ?? '').padEnd(3, '0'))
  const step = stepValue === 'any' ? 0.001 : Number(stepValue) || 60
  const fine = step % 60 !== 0 || [seed, min, max, base].some(value => value.length > 5)
  const precise = !Number.isInteger(step) || [seed, min, max, base].some(value => value.includes('.'))
  const value = hour + ':' + minute + (fine ? ':' + second : '') + (precise ? '.' + fraction.padStart(3, '0') : '')
  const valid = useMemo(() => {
    const probe = document.createElement('input')
    probe.type = 'time'
    probe.min = min
    probe.max = max
    probe.step = stepValue
    probe.defaultValue = base
    probe.value = value
    return !!probe.value && probe.validity.valid
  }, [min, max, stepValue, base, value])
  return <div className="grid w-72 max-w-full gap-4 p-4">
    <div className="grid grid-cols-2 gap-2">
      <SelectField autoFocus={autoFocus} label={text.hour} value={hour} data-testid={'time-' + name + '-hour'} onChange={e => setHour(e.target.value)}>
        {Array.from({ length: 24 }, (_, i) => <option key={i}>{pad(i)}</option>)}</SelectField>
      <SelectField label={text.minute} value={minute} data-testid={'time-' + name + '-minute'} onChange={e => setMinute(e.target.value)}>
        {Array.from({ length: 60 }, (_, i) => <option key={i}>{pad(i)}</option>)}</SelectField>
      {fine && <SelectField label={text.second} value={second} data-testid={'time-' + name + '-second'} onChange={e => setSecond(e.target.value)}>
        {Array.from({ length: 60 }, (_, i) => <option key={i}>{pad(i)}</option>)}</SelectField>}
      {precise && <label className="grid gap-2 text-sm font-medium">{text.fraction}
        <input className="ds-control" type="text" inputMode="numeric" value={fraction} maxLength={3} pattern="[0-9]{0,3}"
          data-testid={'time-' + name + '-fraction'} onChange={e => setFraction(e.target.value.replace(/\D/g, ''))} /></label>}
    </div>
    {!valid && <p role="status" className="text-sm text-destructive">{text.unavailable}</p>}
    <div className="flex justify-end gap-2">
      <Button variant="outline" data-testid={'time-' + name + '-cancel'} onClick={close}>{text.cancel}</Button>
      <Button disabled={!valid} data-testid={'time-' + name + '-apply'} onClick={() => commit(value)}>{text.apply}</Button>
    </div>
  </div>
}

export function TimeField({ ref, name, id: suppliedId, label, description, error, value, defaultValue, disabled, readOnly, required,
  className, onChange, placeholder = '--:--', ...props }: Omit<ComponentProps<typeof TextField>, 'type'>) {
  const fallback = useId()
  const id = suppliedId ?? fallback
  const key = name ?? 'time'
  const node = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => node.current!, [])
  const [current, setCurrent] = useState(String(defaultValue ?? ''))
  const display = value === undefined ? current : String(value)
  useEffect(() => {
    if (value === undefined) setCurrent(node.current?.value ?? '')
  }, [defaultValue, value])
  useEffect(() => {
    const form = node.current?.form
    const reset = () => queueMicrotask(() => setCurrent(node.current?.value ?? ''))
    form?.addEventListener('reset', reset)
    return () => form?.removeEventListener('reset', reset)
  }, [props.form])
  function commit(time: string) {
    const input = node.current
    if (!input) return
    if (time) {
      const [hours, minutes, seconds = '0'] = time.split(':')
      input.valueAsNumber = (Number(hours) * 3600 + Number(minutes) * 60) * 1000 + Math.round(Number(seconds) * 1000)
    } else {
      input.valueAsNumber = NaN
    }
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.dispatchEvent(new Event('change', { bubbles: true }))
  }
  const field = id + '-trigger'
  return <PickerPopover kind="time" name={key} fieldId={field} label={label} displayValue={display} placeholder={placeholder}
    disabled={disabled} readOnly={readOnly} required={required} description={description} error={error}
    describedBy={props['aria-describedby']} invalid={props['aria-invalid']} className={className}
    onClear={() => commit('')} formInputs={<input {...props} ref={node} id={id} name={name} type="time" value={value}
      defaultValue={defaultValue} disabled={disabled} readOnly={readOnly} required={required} data-ds-custom
      aria-label={props['aria-label'] ?? label} aria-invalid={error ? true : props['aria-invalid']}
      aria-describedby={[props['aria-describedby'], description && field + '-help', error && field + '-error'].filter(Boolean).join(' ') || undefined}
      data-testid={'form-' + key + '-input'} className={cn(styles.nativeInput, className)}
      onChange={e => { setCurrent(e.currentTarget.value); onChange?.(e) }} />}>
    {close => node.current && <TimePanel initial={node.current.value} min={node.current.min} max={node.current.max}
      stepValue={node.current.step} base={node.current.defaultValue} name={key} commit={time => { commit(time); close() }} close={close} />}
  </PickerPopover>
}
