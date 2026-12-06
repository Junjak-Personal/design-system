import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { Icon } from '@iconify/react'
import close from '@iconify-icons/material-symbols/close'
import { Button } from '../ui/button'
import { useAutoDismiss } from './use-auto-dismiss'
import type { NoticeAction } from './inline-notice'

type SnackbarProps = {
  /** Keep the component mounted with a null message between notifications. */
  message: string | null
  dismissLabel: string
  onDismiss: () => void
  returnFocusRef?: RefObject<HTMLElement | null>
} & (
  | { action: NoticeAction; durationMs?: never }
  | { action?: never; /** Omit to keep the message visible until dismissed. */ durationMs?: number }
)

export function Snackbar({ message, dismissLabel, onDismiss, action, durationMs, returnFocusRef }: SnackbarProps) {
  const container = useRef<HTMLDivElement>(null)
  const origin = useRef<HTMLElement | null>(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const open = message !== null

  useLayoutEffect(() => {
    if (open) origin.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    else {
      setHovered(false)
      setFocused(false)
    }
  }, [open])

  useAutoDismiss(message, durationMs, hovered || focused || !!action, onDismiss)

  function dismiss() {
    if (container.current?.contains(document.activeElement)) {
      const target = returnFocusRef?.current ?? origin.current
      if (target?.isConnected) target.focus({ preventScroll: true })
    }
    onDismiss()
  }

  return <div ref={container}
    className={open
      ? 'fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-50 mx-auto flex w-fit max-w-[min(32rem,calc(100%-1.5rem))] flex-wrap items-center gap-2 rounded-lg bg-foreground px-3 py-2 text-background shadow-lg'
      : 'sr-only'}
    onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}
    onFocus={() => setFocused(true)} onBlur={event => setFocused(event.currentTarget.contains(event.relatedTarget))}
    onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        event.stopPropagation()
        dismiss()
      }
    }}>
    <span role="status" aria-atomic="true" className="min-w-0 flex-[1_1_8rem] wrap-anywhere px-1 text-sm">{message}</span>
    {open && <div className="ms-auto flex max-w-full items-center gap-2">
      {action && <Button variant="outline" className="h-auto min-h-9 min-w-0 shrink whitespace-normal wrap-anywhere border-current/50 text-background hover:bg-background/10"
        data-testid="snackbar-action-activate" onClick={() => { dismiss(); action.onClick() }}>{action.label}</Button>}
      <Button variant="ghost" size="icon" aria-label={dismissLabel} className="border-current/50 text-background hover:bg-background/10"
        data-testid="snackbar-message-dismiss" onClick={dismiss}><Icon icon={close} aria-hidden="true" /></Button>
    </div>}
  </div>
}
