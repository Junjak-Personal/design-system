import { useId, type ComponentProps, type ReactNode } from 'react'
import { Input } from '../ui/input'
import { cn } from '../../lib/utils'

type FieldLabels = {
  label: string
  description?: string
  error?: string
}

type FieldAttributes = Pick<ComponentProps<'input'>, 'id' | 'required' | 'aria-describedby' | 'aria-invalid'>

function FieldFrame({ label, description, error, children, id: suppliedId, required,
  'aria-describedby': describedBy, 'aria-invalid': invalid,
}: FieldLabels & FieldAttributes & { children: (attributes: FieldAttributes) => ReactNode }) {
  const generatedId = useId()
  const id = suppliedId ?? generatedId
  const descriptionIds = [describedBy, description && id + '-help', error && id + '-error'].filter(Boolean).join(' ')
  return (
    <div className="grid min-w-0 gap-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}{required && <span aria-hidden="true" className="ms-1 text-muted-foreground">*</span>}
      </label>
      {children({ id, required, 'aria-describedby': descriptionIds || undefined, 'aria-invalid': error ? true : invalid })}
      {description && <p id={id + '-help'} className="text-sm text-muted-foreground">{description}</p>}
      {error && <p id={id + '-error'} className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  )
}

const fieldStyle = 'min-h-11 w-full min-w-0 rounded-md border border-input bg-secondary px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive'

export function TextField({ label, description, error, className, ...input }: FieldLabels & ComponentProps<'input'>) {
  return (
    <FieldFrame {...input} label={label} description={description} error={error}>
      {attributes => <Input data-testid={'form-' + (input.name ?? 'text') + '-input'} {...input} {...attributes}
        className={cn(fieldStyle, className)} />}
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

/** The submitted value uses HH:mm. The browser supplies its local time picker. */
export function TimeField({ className, ...input }: Omit<ComponentProps<typeof TextField>, 'type'>) {
  return <TextField {...input} type="time" className={cn('tabular-nums', className)} />
}
