import { Icon } from '@iconify/react'
import close from '@iconify-icons/material-symbols/close-rounded'
import { useLocale } from '../../locale'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { tagCopy } from './copy'

type TagProps = { label: string } & (
  | { onRemove: () => void; disabled?: boolean; removeTestId?: string }
  | { onRemove?: never; disabled?: never; removeTestId?: never }
)

export function Tag({ label, onRemove, disabled, removeTestId = 'tag-item-remove' }: TagProps) {
  const copy = tagCopy[useLocale()]
  return <Badge className="max-w-full min-h-7 gap-1.5 rounded-full border-border py-0.5 ps-2.5 pe-2.5 font-medium leading-snug has-[button]:pe-0.5">
    <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
    {onRemove && <Button variant="ghost" size="icon-xs" className="rounded-full border-border"
      aria-label={copy.remove(label)} title={copy.remove(label)} disabled={disabled}
      onClick={onRemove} data-testid={removeTestId}><Icon icon={close} aria-hidden="true" /></Button>}
  </Badge>
}
