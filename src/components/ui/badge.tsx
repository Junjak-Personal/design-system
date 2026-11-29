import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'

export function Badge({ className, ...props }: ComponentProps<'span'>) {
  return <span {...props} data-slot="badge" className={cn('inline-flex items-center rounded-sm border bg-secondary px-1.5 py-0.5 text-xs leading-none font-bold text-secondary-foreground', className)} />
}
