import { useLayoutEffect, useRef, type ComponentProps } from 'react'
import { cn } from '../../lib/utils'

type CheckboxProps = Omit<ComponentProps<'input'>, 'type' | 'children' | 'ref'> & {
  label: string
  hideLabel?: boolean
  indeterminate?: boolean
}

export function Checkbox({ label, hideLabel, indeterminate = false, className, ...input }: CheckboxProps) {
  const control = useRef<HTMLInputElement>(null)
  useLayoutEffect(() => {
    if (control.current) control.current.indeterminate = indeterminate
  }, [indeterminate, input.checked])
  return <label className="inline-flex cursor-pointer items-center gap-2 text-sm has-disabled:cursor-not-allowed has-disabled:opacity-60">
    <input type="checkbox" ref={control} data-testid="checkbox-value-toggle" {...input} className={cn('ds-control', className)} />
    <span className={hideLabel ? 'sr-only' : undefined}>{label}</span>
  </label>
}
