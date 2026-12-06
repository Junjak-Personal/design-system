import { cn } from '../../lib/utils'

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn('block h-4 rounded-sm bg-muted motion-safe:animate-pulse', className)} />
}
