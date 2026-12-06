import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import check from '@iconify-icons/material-symbols/check'
import chevron from '@iconify-icons/material-symbols/chevron-right'
import { cn } from '../../lib/utils'
import { AdaptiveDialog } from '../layout/adaptive-dialog'
import { Button } from '../ui/button'

export type SettingsSectionProps = {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
}

export function SettingsSection({ title, description, action, children }: SettingsSectionProps) {
  const heading = useId()
  return <section aria-labelledby={heading} className="min-w-0">
    <header className="mb-2 flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
      <div className="min-w-0 flex-1 wrap-anywhere">
        <h2 id={heading} className="text-base leading-snug font-semibold text-foreground">{title}</h2>
        {description && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {action}
    </header>
    <div className="divide-y divide-border">{children}</div>
  </section>
}

type RowContent = { label: string; icon?: ReactNode; value?: string; description?: string }

function RowContents({ label, icon, value, description, descriptionId }: RowContent & { descriptionId?: string }) {
  return <>
    {icon && <span aria-hidden="true" className="shrink-0 text-muted-foreground [&_svg]:size-icon-control">{icon}</span>}
    <span className="grid min-w-0 flex-1 gap-0.5 wrap-anywhere">
      <span className="font-medium">{label}</span>
      {description && <span id={descriptionId} aria-hidden={descriptionId ? true : undefined}
        className="text-sm leading-snug text-muted-foreground">{description}</span>}
    </span>
    {value && <span className="min-w-0 max-w-[40%] text-end wrap-anywhere text-muted-foreground tabular-nums">{value}</span>}
  </>
}

const rowClasses = 'flex w-full min-w-0 items-center gap-3 bg-card px-4 py-3 text-start text-sm text-foreground min-h-[52px]'

export type SettingsRowProps = RowContent & Omit<ComponentProps<'button'>, 'children' | 'value'> & { 'data-testid': string }

export function SettingsRow({ label, icon, value, description, className, type = 'button', 'aria-describedby': describedBy, ...button }: SettingsRowProps) {
  const hintId = useId()
  const hints = [describedBy, description && hintId].filter(Boolean).join(' ')
  return <button aria-describedby={hints || undefined} type={type} className={cn(rowClasses, 'enabled:hover:bg-secondary enabled:active:bg-muted focus-visible:relative focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-50', className)} {...button}>
    <RowContents label={label} icon={icon} value={value} description={description} descriptionId={hintId} />
    <Icon icon={chevron} aria-hidden="true" className="size-icon-inline shrink-0 text-muted-foreground rtl:rotate-180" />
  </button>
}

export type SettingsValueRowProps = Omit<RowContent, 'value'> & { value: string }

export function SettingsValueRow({ label, icon, value, description }: SettingsValueRowProps) {
  return <div className={cn(rowClasses, 'pe-10')}><RowContents label={label} value={value} icon={icon} description={description} /></div>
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
    <SettingsRow label={label} icon={icon} description={description} value={displayValue ?? options.find(option => option.value === value)?.label}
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
