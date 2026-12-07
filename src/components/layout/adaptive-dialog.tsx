import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import close from '@iconify-icons/material-symbols/close'
import { Button } from '../ui/button'
import styles from './layout.module.css'

export function AdaptiveDialog({ open, onOpenChange, title, closeLabel, children, footer, descriptionId, variant = 'sheet' }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  closeLabel: string
  children: ReactNode
  footer?: ReactNode
  descriptionId?: string
  variant?: 'sheet' | 'dialog' | 'alert'
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const element = dialog.current
    if (open && element && !element.open) {
      element.showModal()
      return () => { if (element.open) element.close() }
    }
  }, [open])

  return (
    <dialog ref={dialog} role={variant === 'alert' ? 'alertdialog' : undefined} aria-describedby={descriptionId} aria-labelledby={titleId} data-variant={variant} className={styles.dialog}
      onClose={event => { if (open && !event.currentTarget.open) onOpenChange(false) }}>
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border p-4">
        <h1 id={titleId} className="text-xl font-semibold">{title}</h1>
        {variant !== 'alert' && <Button variant="ghost" size="icon-touch" type="button" aria-label={closeLabel} title={closeLabel}
          data-testid="dialog-panel-close" onClick={() => onOpenChange(false)}><Icon icon={close} aria-hidden="true" /></Button>}
      </header>
      <div className="min-h-0 overflow-y-auto overscroll-contain p-4">{children}</div>
      {footer != null && <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border p-4">{footer}</footer>}
    </dialog>
  )
}
