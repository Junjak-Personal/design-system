import { useId } from 'react'
import { AdaptiveDialog } from './adaptive-dialog'
import { Button } from '../ui/button'

export function AlertDialog({ open, onOpenChange, title, description, cancelLabel, confirmLabel, onConfirm }: {
  open: boolean; onOpenChange: (open: boolean) => void; title: string; description: string
  cancelLabel: string; confirmLabel: string; onConfirm: () => void
}) {
  const descriptionId = useId()
  return <AdaptiveDialog open={open} onOpenChange={onOpenChange} title={title} closeLabel={cancelLabel}
    variant="alert" descriptionId={descriptionId} footer={<>
      <Button autoFocus variant="outline" onClick={() => onOpenChange(false)} data-testid="alert-dialog-cancel">{cancelLabel}</Button>
      <Button variant="destructive" onClick={() => { onOpenChange(false); onConfirm() }} data-testid="alert-dialog-confirm">{confirmLabel}</Button>
    </>}>
    <p id={descriptionId}>{description}</p>
  </AdaptiveDialog>
}
