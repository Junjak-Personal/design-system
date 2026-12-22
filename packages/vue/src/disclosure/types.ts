export interface AccordionItem { id: string; title: string; content?: string }
export interface AccordionProps { label: string; items: readonly AccordionItem[]; mode?: 'multiple' | 'single' }
export type ProgressBarProps = { label: string } & ({ value: number; max?: number } | { value?: never; max?: never })

export type StorageMeterTone = 'normal' | 'warning' | 'danger'

export type StorageMeterFormat = 'bytes' | 'number' | ((value: number) => string)

export interface StorageMeterProps {
  used: number
  quota: number
  label?: string
  ariaLabel?: string
  description?: string
  format?: StorageMeterFormat
  unit?: string
  warningThreshold?: number
  dangerThreshold?: number
  showPercentage?: boolean
  showValues?: boolean
  testPrefix?: string
}

export function formatStorageBytes(bytes: number): string {
  const safe = Number.isFinite(bytes) && bytes > 0 ? bytes : 0
  if (safe < 1024) return `${Math.round(safe)} B`
  const kb = safe / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  const mb = kb / 1024
  if (mb < 1024) return `${mb.toFixed(1)} MB`
  const gb = mb / 1024
  if (gb < 1024) return `${gb.toFixed(2)} GB`
  return `${(gb / 1024).toFixed(2)} TB`
}
