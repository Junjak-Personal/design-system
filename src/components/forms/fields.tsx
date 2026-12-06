import { useEffect, useId, useImperativeHandle, useRef, useState, type CSSProperties, type ComponentProps, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import eye from '@iconify-icons/material-symbols/visibility-outline'
import eyeOff from '@iconify-icons/material-symbols/visibility-off-outline'
import upload from '@iconify-icons/material-symbols/upload-file-outline'
import { useLocale } from '../../locale'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { cn } from '../../lib/utils'
import motion from '../motion/motion.module.css'
import otp from './otp.module.css'

type FieldLabels = {
  label: string
  description?: string
  error?: string
}

type FieldAttributes = Pick<ComponentProps<'input'>, 'id' | 'required' | 'aria-describedby' | 'aria-invalid'>

export function FieldFrame({ label, description, error, children, id: suppliedId, required,
  'aria-describedby': describedBy, 'aria-invalid': invalid,
}: FieldLabels & FieldAttributes & { children: (attributes: FieldAttributes) => ReactNode }) {
  const generatedId = useId()
  const id = suppliedId ?? generatedId
  const descriptionIds = [describedBy, description && id + '-help', error && id + '-error'].filter(Boolean).join(' ')
  return (
    <div className={cn('grid min-w-0 gap-2', motion.field)}>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}{required && <span aria-hidden="true" className="ms-1 text-muted-foreground">*</span>}
      </label>
      {children({ id, required, 'aria-describedby': descriptionIds || undefined, 'aria-invalid': error ? true : invalid })}
      {description && <p id={id + '-help'} className="text-sm text-muted-foreground">{description}</p>}
      {error && <p role="alert" id={id + '-error'} className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  )
}

const fieldStyle = 'ds-control min-h-11 w-full min-w-0 rounded-md border bg-card px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive'

export function TextField({ label, description, error, className, leadingText, trailingText, ...input }:
  FieldLabels & ComponentProps<'input'> & { leadingText?: string; trailingText?: string }) {
  return (
    <FieldFrame {...input} label={label} description={description} error={error}>
      {attributes => {
        const control = <Input data-testid={'form-' + (input.name ?? 'text') + '-input'} {...input} {...attributes}
          className={cn(fieldStyle, (leadingText || trailingText) && 'border-0 bg-transparent shadow-none focus-visible:ring-0 focus-visible:outline-none', className)} />
        if (!leadingText && !trailingText) return control
        return <div className="flex min-w-0 items-center rounded-md border border-[var(--ds-field-border)] bg-card focus-within:outline-2 focus-within:outline-ring has-aria-invalid:border-destructive">
          {leadingText && <span aria-hidden="true" className="ps-3 text-sm text-muted-foreground">{leadingText}</span>}{control}
          {trailingText && <span aria-hidden="true" className="pe-3 text-sm text-muted-foreground">{trailingText}</span>}
        </div>
      }}
    </FieldFrame>
  )
}

export function TextareaField({ label, description, error, className, ...textarea }: FieldLabels & ComponentProps<'textarea'>) {
  return (
    <FieldFrame {...textarea} label={label} description={description} error={error}>
      {attributes => <textarea rows={3} data-testid={'form-' + (textarea.name ?? 'textarea') + '-input'} {...textarea} {...attributes}
        className={cn(fieldStyle, 'resize-y', className)} />}
    </FieldFrame>
  )
}

export function SelectField({ label, description, error, className, children, ...select }: FieldLabels & ComponentProps<'select'>) {
  return (
    <FieldFrame {...select} label={label} description={description} error={error}>
      {attributes => <select data-testid={'form-' + (select.name ?? 'option') + '-select'} {...select} {...attributes}
        className={cn(fieldStyle, className)}>{children}</select>}
    </FieldFrame>
  )
}

export { TimeField } from './time-field'

export function PasswordField({ label, description, error, toggleLabel, className, ...input }:
  Omit<ComponentProps<typeof TextField>, 'type'> & { toggleLabel: string }) {
  const [visible, setVisible] = useState(false)
  return <FieldFrame {...input} label={label} description={description} error={error}>
    {attributes => <div className="relative min-w-0">
      <Input autoComplete="current-password" spellCheck={false} autoCapitalize="none" {...input} {...attributes}
        data-testid={'form-' + (input.name ?? 'password') + '-input'} type={visible ? 'text' : 'password'}
        className={cn(fieldStyle, 'pe-12', className)} />
      <Button variant="ghost" size="icon-sm" className="absolute end-1.5 top-1/2 -translate-y-1/2" aria-label={toggleLabel} title={toggleLabel} disabled={input.disabled} aria-pressed={visible} aria-controls={attributes.id}
        data-testid={'form-' + (input.name ?? 'password') + '-reveal'} onClick={() => setVisible(current => !current)}><Icon aria-hidden="true" icon={visible ? eyeOff : eye} /></Button>
    </div>}
  </FieldFrame>
}

const fileCopy = {
  ko: { pick: '파일 선택', empty: '선택한 파일 없음' }, en: { pick: 'Choose files', empty: 'No files selected' },
  ja: { pick: 'ファイルを選択', empty: '選択されたファイルはありません' },
}

export function FileField({ label, description, error, className, ref, onChange, ...input }:
  Omit<ComponentProps<typeof TextField>, 'type' | 'value' | 'defaultValue' | 'leadingText' | 'trailingText'>) {
  const text = fileCopy[useLocale()]
  const field = useRef<HTMLInputElement>(null)
  const [names, setNames] = useState<string[]>([])
  useImperativeHandle(ref, () => field.current!, [])
  useEffect(() => {
    const form = field.current?.form
    const reset = () => queueMicrotask(() => setNames(Array.from(field.current?.files ?? [], file => file.name)))
    form?.addEventListener('reset', reset)
    return () => form?.removeEventListener('reset', reset)
  }, [input.form])
  return <FieldFrame {...input} label={label} description={description} error={error}>
    {attributes => <div className={cn('relative flex min-h-14 min-w-0 items-center gap-3 rounded-md border border-dashed border-[var(--ds-field-border)] bg-card p-2 has-focus-visible:outline-2 has-focus-visible:outline-ring has-disabled:opacity-55 has-aria-invalid:border-destructive', className)}>
      <span aria-hidden="true" className="inline-flex shrink-0 items-center gap-2 rounded-md border bg-secondary px-3 py-2 text-sm font-medium"><Icon icon={upload} />{text.pick}</span>
      <span aria-hidden="true" className="min-w-0 truncate text-sm text-muted-foreground" title={names.join(', ')}>{names.join(', ') || text.empty}</span>
      <input data-testid={'form-' + (input.name ?? 'file') + '-select'} {...input} {...attributes} ref={field} type="file" data-ds-custom
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed" onChange={e => {
          setNames(Array.from(e.currentTarget.files ?? [], file => file.name))
          onChange?.(e)
        }} />
    </div>}
  </FieldFrame>
}

export function Slider({ label, value, valueText = String(value), onValueChange, ...input }:
  Pick<ComponentProps<'input'>, 'id' | 'name' | 'min' | 'max' | 'step' | 'disabled' | 'ref'> & {
    label: string; value: number; valueText?: string; onValueChange: (value: number) => void; 'data-testid'?: string
  }) {
  const fallback = useId()
  const id = input.id ?? fallback
  const min = Number(input.min ?? 0)
  const max = Number(input.max ?? 100)
  const progress = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0
  return <div className="grid gap-1">
    <div className="flex justify-between gap-2 text-sm font-medium"><label htmlFor={id}>{label}</label>
      <span aria-hidden="true" className="font-mono text-muted-foreground">{valueText}</span></div>
    <input data-testid={'form-' + (input.name ?? 'range') + '-change'} {...input} id={id} type="range" value={value}
      aria-valuetext={valueText} onChange={e => onValueChange(e.currentTarget.valueAsNumber)}
      style={{ '--ds-range-fill': progress * 100 + '%' } as CSSProperties}
      className="ds-control min-h-9 w-full cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-50" />
  </div>
}

export function InputOTP({ length = 6, value, onValueChange, label, description, error, ...input }:
  FieldLabels & FieldAttributes & Pick<ComponentProps<'input'>, 'name' | 'disabled' | 'readOnly' | 'ref'> & {
    length?: 4 | 6 | 8; value: string; onValueChange: (digits: string) => void
  }) {
  return <FieldFrame {...input} label={label} description={description} error={error}>
    {attributes => <div dir="ltr" className={otp.control} style={{ maxWidth: length * 2.75 + 'rem', '--otp-length': length } as CSSProperties}>
      <div aria-hidden="true" className={otp.slots}>{Array.from({ length }, (_, i) => <span key={i} />)}</div>
      <input {...input} {...attributes} data-testid={'form-' + (input.name ?? 'otp') + '-input'}
        data-ds-custom type="text" inputMode="numeric" autoComplete="one-time-code" spellCheck={false}
        pattern={'[0-9]{' + length + '}'} value={value} className={otp.input}
        onChange={e => onValueChange(e.currentTarget.value.normalize('NFKC').replace(/[^0-9]/g, '').slice(0, length))} />
    </div>}
  </FieldFrame>
}
