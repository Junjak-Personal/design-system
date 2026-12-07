import { useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { AdaptiveDialog } from '../layout/adaptive-dialog'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { splitLocalDateTime, type DateTimeSheetLabels } from './date-time-model'

type DateTimeSheetProps = DateTimeSheetLabels & {
  value: string
  onValueChange: (value: string) => void
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DateTimeSheet(props: DateTimeSheetProps) {
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null)
  const parentForm = anchor?.closest('form')
  const editor = props.open && <DateTimeEditor {...props} />
  return <><span hidden ref={setAnchor} />{anchor && (parentForm?.parentElement
    ? createPortal(editor, parentForm.parentElement) : editor)}</>
}

function DateTimeEditor({ value, onValueChange, onOpenChange, title, closeLabel,
  dateLabel, timeLabel, cancelLabel, applyLabel }: DateTimeSheetProps) {
  const id = useId()
  const [draft, setDraft] = useState(() => splitLocalDateTime(value))

  return <AdaptiveDialog open onOpenChange={onOpenChange} title={title} closeLabel={closeLabel} footer={<>
    <Button type="button" variant="outline" data-testid="datetime-sheet-cancel" onClick={() => onOpenChange(false)}>{cancelLabel}</Button>
    <Button type="submit" form={id} disabled={!draft.day || !draft.time} data-testid="datetime-sheet-apply">{applyLabel}</Button>
  </>}>
    <form id={id} className="grid gap-4" onSubmit={event => {
      event.preventDefault()
      event.stopPropagation()
      onValueChange(draft.day + 'T' + draft.time)
      onOpenChange(false)
    }}>
      <label className="grid gap-2">{dateLabel}<Input type="date" required value={draft.day} data-testid="datetime-date-input"
        onChange={event => setDraft({ ...draft, day: event.currentTarget.value })} /></label>
      <label className="grid gap-2">{timeLabel}<Input type="time" required value={draft.time} data-testid="datetime-time-input"
        onChange={event => setDraft({ ...draft, time: event.currentTarget.value })} /></label>
    </form>
  </AdaptiveDialog>
}
