import { Icon } from '@iconify/react'
import saved from '@iconify-icons/material-symbols/cloud-done-outline'
import dirty from '@iconify-icons/material-symbols/edit-outline'
import saving from '@iconify-icons/material-symbols/progress-activity'
import offline from '@iconify-icons/material-symbols/cloud-off-outline'
import warning from '@iconify-icons/material-symbols/warning-outline'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'

const copy = {
  ko: { saved: '저장됨', dirty: '고치는 중', saving: '저장 중…', error: '저장 실패', stored: '기기에 보관', lost: '저장 안 됨', conflict: '충돌', format: '저장 보류', retry: '다시 시도', storedHint: '이 기기에 보관했습니다. 연결되면 다시 저장합니다.', lostHint: '기기에도 저장하지 못했습니다. 연결 후 다시 저장하세요.' },
  en: { saved: 'Saved', dirty: 'Editing', saving: 'Saving…', error: 'Save failed', stored: 'On device', lost: 'Unsaved', conflict: 'Conflict', format: 'Save paused', retry: 'Retry', storedHint: 'Stored on this device until the connection returns.', lostHint: 'Could not save on this device. Save again when connected.' },
  ja: { saved: '保存済み', dirty: '編集中', saving: '保存中…', error: '保存失敗', stored: '端末に保存', lost: '未保存', conflict: '競合', format: '保存保留', retry: '再試行', storedHint: 'この端末に保管しました。接続が戻ると保存します。', lostHint: '端末にも保存できませんでした。再接続後に保存してください。' },
}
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
