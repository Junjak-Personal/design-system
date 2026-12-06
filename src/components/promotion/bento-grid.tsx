import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'
import { Card } from '../ui/card'

export function BentoGrid({ children, className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={cn('@container grid min-w-0 gap-3', className)}>
    <div className="grid min-w-0 gap-3 @md:grid-cols-3">{children}</div>
  </div>
}

export function BentoCard({ wide, className, ...props }: ComponentProps<typeof Card> & { wide?: boolean }) {
  return <Card {...props} className={cn('gap-3 p-5', wide && '@md:col-span-2', className)} />
}
