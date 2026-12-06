import type { ComponentProps } from 'react'
import { Icon } from '@iconify/react'
import check from '@iconify-icons/material-symbols/check-rounded'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'

type FilterChipProps = Pick<ComponentProps<'button'>, 'disabled' | 'ref' | 'className'> & {
  label: string
  icon?: ComponentProps<typeof Icon>['icon']
  selected: boolean
  onSelectedChange: (selected: boolean) => void
  'data-testid'?: string
}

export function FilterChip({ label, icon, selected, onSelectedChange, className, ...props }: FilterChipProps) {
  const leadingIcon = icon ?? (selected ? check : undefined)
  return <Button type="button" variant="outline" aria-pressed={selected}
    data-testid="filter-chip-toggle" {...props} onClick={() => onSelectedChange(!selected)}
    className={cn('h-auto min-h-9 max-w-full shrink gap-1.5 rounded-full bg-card px-3 py-1.5 whitespace-normal shadow-none aria-pressed:border-accent-foreground/60 aria-pressed:bg-accent aria-pressed:text-accent-foreground', className)}>
    {leadingIcon && <Icon icon={leadingIcon} aria-hidden="true" className="size-4" />}
    {label}
    {icon && selected && <Icon icon={check} aria-hidden="true" className="size-icon-inline" />}
  </Button>
}
