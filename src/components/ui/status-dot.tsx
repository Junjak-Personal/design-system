import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'
import type { BadgeTone } from './badge'
import styles from './badge.module.css'

export function StatusDot({ tone = 'neutral', label, className, ...props }:
  Omit<ComponentProps<'span'>, 'children'> & { tone?: BadgeTone; label: string }) {
  return <span {...props} data-slot="status-dot" data-tone={tone} className={cn(styles.indicator, 'inline-flex items-center gap-2 text-sm text-foreground', className)}>
    <span aria-hidden="true" className={cn(styles.dot, 'size-2 shrink-0 rounded-full')} />
    {label}
  </span>
}
