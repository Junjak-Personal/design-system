import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import check from '@iconify-icons/material-symbols/check'
import chevron from '@iconify-icons/material-symbols/chevron-right'
import { cn } from '../../lib/utils'
import { AdaptiveDialog } from '../layout/adaptive-dialog'
import { Button } from '../ui/button'

export type SettingsSectionProps = {
  title: string
  children: ReactNode
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  const heading = useId()
  return <section aria-labelledby={heading} className="min-w-0">
    <h2 id={heading} className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{title}</h2>
    <div className="divide-y divide-border">{children}</div>
  </section>
}

type RowContent = { label: string; icon?: ReactNode; value?: string }

function RowContents({ label, icon, value }: RowContent) {
  return <>
    {icon && <span aria-hidden="true" className="shrink-0 text-muted-foreground [&_svg]:size-5">{icon}</span>}
    <span className="min-w-0 flex-1 font-medium">{label}</span>
    {value && <span className="max-w-[48%] text-end text-muted-foreground tabular-nums">{value}</span>}
  </>
}

const rowClasses = 'flex w-full min-w-0 items-center gap-3 bg-card px-3 py-3 text-start text-sm text-foreground min-h-[52px]'

export type SettingsRowProps = RowContent & Omit<ComponentProps<'button'>, 'children' | 'value'> & { 'data-testid': string }

export function SettingsRow({ label, icon, value, className, type = 'button', ...button }: SettingsRowProps) {
  return <button type={type} className={cn(rowClasses, 'hover:bg-secondary focus-visible:relative disabled:opacity-50', className)} {...button}>
    <RowContents label={label} icon={icon} value={value} />
    <Icon icon={chevron} aria-hidden="true" className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
  </button>
}

export type SettingsValueRowProps = Pick<RowContent, 'label' | 'icon'> & { value: string }

export function SettingsValueRow({ label, icon, value }: SettingsValueRowProps) {
  return <div className={cn(rowClasses, 'pe-10')}><RowContents label={label} value={value} icon={icon} /></div>
}

export type SettingsPickerRowProps<Value extends string | number> = {
  label: string
  icon?: ReactNode
  name: string
  options: readonly { value: Value; label: string }[]
  value: Value
  displayValue?: string
  description?: string
  onValueChange: (value: Value) => void
  closeLabel: string
}

export function SettingsPickerRow<Value extends string | number>({ label, icon, name, options, value, displayValue, description,
  onValueChange, closeLabel }: SettingsPickerRowProps<Value>) {
  const [open, setOpen] = useState(false)
  const selected = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => { if (open) selected.current?.focus() }, [open])
  return <div>
    <SettingsRow label={label} icon={icon} value={displayValue ?? options.find(option => option.value === value)?.label}
      data-testid={'settings-' + name + '-open'} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} />
    <AdaptiveDialog open={open} onOpenChange={setOpen} title={label} closeLabel={closeLabel}>
      {description && <p className="mb-3 text-sm text-muted-foreground">{description}</p>}
      <div className="grid gap-1.5">
        {options.map(option => <Button key={option.value} variant={option.value === value ? 'secondary' : 'outline'}
          className="min-h-11 justify-between" aria-pressed={option.value === value} ref={option.value === value ? selected : undefined}
          data-testid={'settings-' + name + '-select-' + option.value}
          onClick={() => { onValueChange(option.value); setOpen(false) }}>
          {option.label}{option.value === value && <Icon icon={check} aria-hidden="true" />}
        </Button>)}
      </div>
    </AdaptiveDialog>
  </div>
}
