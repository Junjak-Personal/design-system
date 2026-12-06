import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'

export function Separator({ orientation = 'horizontal', decorative = false, className, ...attributes }:
  ComponentProps<'div'> & { orientation?: 'horizontal' | 'vertical'; decorative?: boolean }) {
  return <div {...attributes} role={decorative ? 'none' : 'separator'} aria-orientation={decorative ? undefined : orientation}
    className={cn('shrink-0 bg-border', orientation === 'vertical' ? 'w-px self-stretch' : 'h-px w-full', className)} />
}
