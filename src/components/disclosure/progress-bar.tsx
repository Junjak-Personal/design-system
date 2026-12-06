import { useId } from 'react'
import { cn } from '../../lib/utils'

export type ProgressBarProps = { label: string; className?: string } & (
  | { value: number; max?: number }
  | { value?: never; max?: never }
)

export function ProgressBar({ label, value, max = 100, className }: ProgressBarProps) {
  const id = useId()
  const total = Number.isFinite(max) && max > 0 ? max : 100
  const current = value !== undefined && Number.isFinite(value)
    ? Math.min(total, Math.max(0, value))
    : undefined

  return (
    <div className={cn('grid min-w-0 gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={id} className="font-medium">{label}</label>
        {current !== undefined && <span aria-hidden="true" className="text-muted-foreground tabular-nums">{current === total ? 100 : Math.min(99, Math.round(current / total * 100))}%</span>}
      </div>
      <progress id={id} className="block h-3 w-full accent-accent-foreground" value={current} max={total} />
    </div>
  )
}
