import { Slot } from '@radix-ui/react-slot'
import { useId, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { cn } from '../../lib/utils'

type PopoverReference = Pick<Element, 'getBoundingClientRect'> & { contextElement?: Element }
type Alignment = 'start' | 'center' | 'end'

function placePanel(panel: HTMLElement, anchor: PopoverReference, align: Alignment) {
  const rect = anchor.getBoundingClientRect()
  const context = anchor instanceof Element ? anchor : anchor.contextElement ?? panel
  const rightAligned = (align === 'end') !== (getComputedStyle(context).direction === 'rtl')
  const left = align === 'center' ? rect.left + (rect.width - panel.offsetWidth) / 2
    : rightAligned ? rect.right - panel.offsetWidth : rect.left
  const below = window.innerHeight - rect.bottom - 12
  const above = rect.top - 12
  const flip = panel.scrollHeight + 2 > below && above > below
  panel.style.maxHeight = Math.max(1, flip ? above : below) + 'px'
  panel.style.top = Math.max(8, flip ? rect.top - 4 - panel.offsetHeight : rect.bottom + 4) + 'px'
  panel.style.left = Math.max(8, Math.min(left, document.documentElement.clientWidth - panel.offsetWidth - 8)) + 'px'
}

type PopoverProps = {
  label: string
  trigger?: ReactElement
  reference?: PopoverReference
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  align?: Alignment
  manageFocus?: boolean
  className?: string
  children: ReactNode | ((close: () => void) => ReactNode)
}

export function Popover({ label, trigger, reference, open: controlled, defaultOpen = false, onOpenChange,
  align = 'start', manageFocus = true, className, children }: PopoverProps) {
  const id = useId()
  const invoker = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [localOpen, setLocalOpen] = useState(defaultOpen)
  const open = controlled ?? localOpen

  function requestOpen(next: boolean) {
    if (controlled === undefined) setLocalOpen(next)
    onOpenChange?.(next)
  }

  useLayoutEffect(() => {
    const surface = panel.current
    if (!surface) return
    if (!open) {
      if (surface.matches(':popover-open')) surface.hidePopover()
      return
    }
    if (!surface.matches(':popover-open')) {
      surface.showPopover(invoker.current ? { source: invoker.current } : undefined)
      if (manageFocus) {
        const first = surface.querySelector<HTMLElement>('button:enabled, input:enabled:not([type="hidden"]), select:enabled, textarea:enabled, a[href], [tabindex="0"]')
        const target = first ?? surface
        target.focus({ preventScroll: true })
      }
    }
    const anchor = reference ?? invoker.current
    if (!anchor) return
    const update = () => placePanel(surface, anchor, align)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(surface)
    const context = anchor instanceof Element ? anchor : anchor.contextElement
    if (context) observer.observe(context)
    window.addEventListener('resize', update)
    document.addEventListener('scroll', update, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      document.removeEventListener('scroll', update, true)
    }
  }, [align, open, reference, manageFocus])

  function close() {
    requestOpen(false)
    if (manageFocus) invoker.current?.focus({ preventScroll: true })
  }

  return <>
    {trigger && <Slot ref={invoker} {...{ type: 'button', popoverTarget: id }} aria-controls={id} aria-haspopup="dialog"
      aria-expanded={open} data-testid="popover-panel-toggle" onClick={event => {
        if (event.defaultPrevented) return
        event.preventDefault()
        requestOpen(!open)
      }}>{trigger}</Slot>}
    <div id={id} ref={panel} popover="auto" role="dialog" aria-label={label} tabIndex={-1}
      className={cn('fixed inset-auto m-0 w-max max-w-[calc(100vw-1rem)] overflow-auto overscroll-contain rounded-lg border border-border bg-card p-2 text-card-foreground shadow-md', className)}
      onToggle={event => {
        if (event.newState === 'closed' && open && !event.currentTarget.matches(':popover-open')) requestOpen(false)
      }} onKeyDown={event => {
        if (event.key === 'Escape' && !event.defaultPrevented) {
          event.preventDefault()
          event.stopPropagation()
          close()
        }
      }}>
      {typeof children === 'function' ? children(close) : children}
    </div>
  </>
}
