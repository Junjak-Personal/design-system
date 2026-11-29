import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import close from '@iconify-icons/material-symbols/close'
import { Button } from '../ui/button'
import styles from './layout.module.css'

export function AdaptiveDialog({ open, onOpenChange, title, closeLabel, children, footer, variant = 'sheet' }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  closeLabel: string
  children: ReactNode
  footer?: ReactNode
  variant?: 'sheet' | 'dialog'
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const element = dialog.current
    if (!element || element.open === open) return
    if (open) element.showModal()
    else element.close()
  }, [open])

  return (
    <dialog ref={dialog} aria-labelledby={titleId} data-variant={variant} className={styles.dialog}
      onClose={event => { if (!event.currentTarget.open) onOpenChange(false) }}>
      <header className="flex items-center justify-between gap-3 px-5 pt-5 pb-2">
        <h1 id={titleId} className="text-xl font-semibold">{title}</h1>
        <Button variant="ghost" size="icon" type="button" aria-label={closeLabel} title={closeLabel}
          data-testid="dialog-panel-close" onClick={() => onOpenChange(false)}><Icon icon={close} aria-hidden="true" /></Button>
      </header>
      <div className="px-5 pt-2 pb-5">{children}</div>
      {footer}
    </dialog>
  )
}
