import { Icon } from '@iconify/react'
import saved from '@iconify-icons/material-symbols/cloud-done-outline'
import dirty from '@iconify-icons/material-symbols/edit-outline'
import saving from '@iconify-icons/material-symbols/progress-activity'
import offline from '@iconify-icons/material-symbols/cloud-off-outline'
import warning from '@iconify-icons/material-symbols/warning-outline'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'

import { copy } from './save-status-copy'

const icons = { saved, dirty, saving, error: offline, offline, conflict: warning, format: warning }

export type SaveStatusProps =
  | { status: 'saved' | 'dirty' | 'saving' | 'conflict' | 'format' }
  | { status: 'offline'; draftStored: boolean }
  | { status: 'error'; message: string; onRetry: () => void }

export function SaveStatus(props: SaveStatusProps) {
  const text = copy[useLocale()]
  const label = props.status === 'offline' ? (props.draftStored ? text.stored : text.lost) : text[props.status]
  const icon = <Icon icon={icons[props.status]} aria-hidden="true" className={props.status === 'saving' ? 'size-4 shrink-0 motion-safe:animate-spin' : 'size-4 shrink-0'} />
  const sizing = 'inline-flex h-11 w-11 shrink-0 items-center justify-center gap-1.5 rounded-md text-xs sm:h-8 sm:w-28'
  const hint = props.status === 'offline' ? (props.draftStored ? text.storedHint : text.lostHint) : label

  return <div role="status" aria-atomic="true" data-testid="document-save-status" data-state={props.status}>
    {props.status === 'error'
      ? <Button variant="outline" data-testid="document-save-retry" onClick={props.onRetry}
          className={sizing + ' border-destructive px-1 text-destructive'} aria-label={label + '. ' + props.message + ' · ' + text.retry} title={props.message + ' · ' + text.retry}>
          {icon}<span className="hidden sm:inline">{label}</span>
        </Button>
      : <span title={hint} className={sizing + (props.status === 'offline' && !props.draftStored ? ' text-destructive' : ' text-muted-foreground')}>
          {icon}<span className="sr-only sm:not-sr-only">{label}</span>
          {props.status === 'offline' && <span className="sr-only">{hint}</span>}
        </span>}
  </div>
}
