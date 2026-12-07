import { useId, type ComponentProps, type ReactNode } from 'react'
import type { ChoiceOption } from './choice-option'
import { cn } from '../../lib/utils'

type SwitchRowProps = Omit<ComponentProps<'input'>, 'type' | 'role' | 'children'> & {
  label: string
  description?: string
}

export function SwitchRow({ label, description, className, id: suppliedId, 'aria-describedby': describedBy, ...input }: SwitchRowProps) {
  const generatedId = useId()
  const id = suppliedId ?? generatedId
  const descriptionIds = [describedBy, description && id + '-help'].filter(Boolean).join(' ')
  return (
    <label htmlFor={id} className={cn('flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-md border border-border bg-card p-3 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50', className)}>
      <span className="grid min-w-0 gap-1">
        <span id={id + '-label'} className="font-medium text-foreground">{label}</span>
        {description && <span id={id + '-help'} className="text-sm text-muted-foreground">{description}</span>}
      </span>
      <input type="checkbox" role="switch" data-testid={'form-' + (input.name ?? 'switch') + '-toggle'} {...input}
        id={id} aria-labelledby={id + '-label'} aria-describedby={descriptionIds || undefined} className="peer sr-only" />
      <span aria-hidden="true" className="relative h-6 w-10 shrink-0 rounded-full border border-input bg-muted-foreground transition-colors after:absolute after:start-0.5 after:top-0.5 after:size-[18px] after:rounded-full after:bg-background after:transition-transform peer-checked:border-primary peer-checked:bg-primary peer-checked:after:translate-x-4 rtl:peer-checked:after:-translate-x-4 peer-checked:after:bg-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring motion-reduce:transition-none motion-reduce:after:transition-none" />
    </label>
  )
}

type Segment<Value extends string> = ChoiceOption<Value> & { icon?: ReactNode }

export function SegmentedControl<Value extends string>({ name, label, value, onValueChange, options, disabled, required }: {
  name: string
  label: string
  value: Value | null
  onValueChange: (value: Value) => void
  options: readonly Segment<Value>[]
  disabled?: boolean
  required?: boolean
}) {
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option, index) => (
          <label key={option.value} className="cursor-pointer has-[:disabled]:cursor-not-allowed">
            <input type="radio" name={name} value={option.value} checked={option.value === value}
              disabled={option.disabled} required={required} onChange={() => onValueChange(option.value)}
              data-testid={'form-' + name + '-select-' + index} className="peer sr-only" />
            <span className="inline-flex min-h-10 items-center gap-2 rounded-md border border-input bg-card px-4 py-1.5 text-sm font-medium text-muted-foreground peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-disabled:opacity-50">
              {option.icon && <span aria-hidden="true" className="inline-flex shrink-0 [&_svg]:size-icon-control">{option.icon}</span>}
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function ChoiceField({ label, description, type = 'checkbox', id: suppliedId, className, 'aria-describedby': describedBy, ...input }:
  Omit<ComponentProps<'input'>, 'type' | 'children'> & { type?: 'checkbox' | 'radio'; label: string; description?: string }) {
  const fallback = useId()
  const id = suppliedId ?? fallback
  return <label htmlFor={id} className={cn('flex min-h-11 cursor-pointer items-center gap-3 rounded-md border bg-card px-3 py-2 has-checked:border-ring has-disabled:cursor-not-allowed has-disabled:opacity-60', className)}>
    <input {...input} id={id} type={type} className="ds-control" data-testid={'form-' + (input.name ?? type) + '-choose-' + (input.value ?? 0)}
      aria-describedby={[describedBy, description && id + '-hint'].filter(Boolean).join(' ') || undefined} />
    <span className="grid gap-1"><span className="text-sm font-medium">{label}</span>
      {description && <small id={id + '-hint'} className="text-muted-foreground">{description}</small>}</span>
  </label>
}
