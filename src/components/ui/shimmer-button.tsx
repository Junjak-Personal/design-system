import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'
import { Button } from './button'
import styles from './shimmer-button.module.css'

export function ShimmerButton({ className, ...props }: Omit<ComponentProps<typeof Button>, 'variant' | 'asChild'>) {
  return <Button data-testid="shimmer-action-activate" {...props} className={cn(styles.shimmer, className)} />
}
