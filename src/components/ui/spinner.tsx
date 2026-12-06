import { cn } from '../../lib/utils'

/** Supply a label when the surrounding UI doesn't already announce the operation. */
export function Spinner({ label, className }: { label?: string; className?: string }) {
  return <span role={label ? 'status' : undefined} aria-hidden={label ? undefined : true}
    className={cn('inline-flex size-4 shrink-0 rounded-full border-2 border-current border-e-transparent motion-safe:animate-spin', className)}>
    {label && <span className="sr-only">{label}</span>}
  </span>
}
