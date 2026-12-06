import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import calendar from '@iconify-icons/material-symbols/calendar-month-outline'
import clock from '@iconify-icons/material-symbols/schedule'
import closeIcon from '@iconify-icons/material-symbols/close'
import { cn } from '../../lib/utils'
import { useLocale } from '../../locale'
import styles from './picker-calendar.module.css'

export { CalendarPanel } from './calendar-panel'

const labels = {
  ko: { time: '시간 선택', open: '달력 열기', clear: '선택 지우기' },
  en: { time: 'Choose time', open: 'Open calendar', clear: 'Clear selection' },
  ja: { time: '時刻を選択', open: 'カレンダーを開く', clear: '選択を消去' },
}

interface PickerPopoverProps {
  kind?: 'date' | 'time'
  name: string
  label: string
  displayValue: string
  placeholder: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  description?: string
  error?: string
  fieldId?: string
  className?: string
  describedBy?: string
  invalid?: boolean | 'true' | 'false' | 'grammar' | 'spelling'
  onClear?: () => void
  onOpenChange?: (open: boolean) => void
  formInputs?: ReactNode
  children: (close: () => void) => ReactNode
}

export function PickerPopover({ kind = 'date', name, label, displayValue, placeholder, disabled, readOnly, required,
  description, error, fieldId, className, describedBy, invalid, onClear, onOpenChange, formInputs, children }: PickerPopoverProps) {
  const id = useId()
  const field = fieldId ?? id + '-trigger'
  const copy = labels[useLocale()]
  const panel = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const unavailable = disabled || readOnly
  const descriptions = [describedBy, description && field + '-help', error && field + '-error'].filter(Boolean).join(' ')

  useLayoutEffect(() => {
    const box = panel.current
    const anchor = trigger.current
    if (!open || !box || !anchor) return
    if (unavailable) { box.hidePopover(); return }
    function position() {
      if (!box || !anchor) return
      const rect = anchor.getBoundingClientRect()
      const gap = 4
      const edge = 8
      const below = window.innerHeight - rect.bottom - gap - edge
      const above = rect.top - gap - edge
      const flip = box.scrollHeight + 2 > below && above > below
      box.style.maxHeight = Math.max(32, flip ? above : below) + 'px'
      box.style.left = Math.max(edge, Math.min(rect.left, window.innerWidth - edge - box.offsetWidth)) + 'px'
      box.style.top = Math.max(edge, flip ? rect.top - gap - box.offsetHeight : rect.bottom + gap) + 'px'
    }
    position()
    const resize = new ResizeObserver(position)
    resize.observe(anchor)
    resize.observe(box)
    window.addEventListener('resize', position)
    document.addEventListener('scroll', position, true)
    return () => {
      resize.disconnect()
      window.removeEventListener('resize', position)
      document.removeEventListener('scroll', position, true)
    }
  }, [open, unavailable])

  function close() {
    panel.current?.hidePopover()
    trigger.current?.focus({ preventScroll: true })
  }

  return <div className="grid min-w-0 gap-2">
    <label htmlFor={field} className="text-sm font-medium text-foreground">{label}
      {required && <span aria-hidden="true" className="ms-1 text-muted-foreground">*</span>}
    </label>
    <div className={styles.field}>
      <button type="button" id={field} ref={trigger} popoverTarget={id} aria-haspopup="dialog"
        aria-label={[kind === 'time' ? copy.time : copy.open, label, displayValue].filter(Boolean).join(' · ')} aria-expanded={open}
        aria-describedby={descriptions || undefined} aria-invalid={error ? true : invalid}
        disabled={unavailable} className={cn(styles.trigger, className)} data-populated={!!displayValue}
        data-clearable={!!onClear && !!displayValue && !unavailable} data-testid={kind + '-' + name + '-open'}>
        <Icon icon={kind === 'time' ? clock : calendar} aria-hidden="true" /><span>{displayValue || placeholder}</span>
      </button>
      {formInputs}
      {onClear && displayValue && !unavailable && <button type="button" className={styles.clear}
        aria-label={copy.clear + ' · ' + label} title={copy.clear} data-testid={kind + '-' + name + '-clear'}
        onClick={() => { onClear(); close() }}><Icon icon={closeIcon} aria-hidden="true" /></button>}
    </div>
    {description && <p id={field + '-help'} className="text-sm text-muted-foreground">{description}</p>}
    {error && <p id={field + '-error'} className="text-sm font-medium text-destructive">{error}</p>}
    <div id={id} ref={panel} popover="auto" role="dialog" aria-label={label} className={styles.popover}
      onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close() }
      }}
      onToggle={event => { const next = event.newState === 'open'; setOpen(next); onOpenChange?.(next) }}>
      {open && children(close)}
    </div>
  </div>
}
