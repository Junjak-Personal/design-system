import { useLayoutEffect, useRef, type ComponentProps } from 'react'
import { cn } from '../../lib/utils'
import { bindToolbar } from './toolbar-focus'

export function Toolbar({ label, className, ...attributes }: ComponentProps<'div'> & { label: string }) {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => root.current ? bindToolbar(root.current) : undefined, [])
  return <div {...attributes} ref={root} role="toolbar" aria-label={label} aria-orientation="horizontal"
    {...{ focusgroup: 'toolbar wrap' }}
    className={cn('flex flex-wrap items-center gap-1 rounded-md border border-border bg-card p-1', className)} />
}
