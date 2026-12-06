import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'
import styles from './badge.module.css'

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

type BadgeProps = ComponentProps<'span'> & { tone?: BadgeTone }

export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return <span {...props} data-slot="badge" data-tone={tone} className={cn(
    'inline-flex items-center rounded-sm border px-1.5 py-0.5 text-xs leading-none font-bold',
    tone === 'neutral' ? 'bg-secondary text-secondary-foreground' : [styles.indicator, styles.tinted],
    className,
  )} />
}

export function CountBadge({ count, showZero = false, tone = 'info', className, ...props }:
  Omit<BadgeProps, 'children'> & { count: number; showZero?: boolean }) {
  if (!Number.isSafeInteger(count) || count < 0 || (count === 0 && !showZero)) return null
  return <Badge {...props} tone={tone} className={cn('min-h-5 min-w-5 justify-center rounded-full tabular-nums', className)}>
    {count > 99
      ? <><span aria-hidden="true">99+</span><span className="sr-only">{count}</span></>
      : count}
  </Badge>
}
