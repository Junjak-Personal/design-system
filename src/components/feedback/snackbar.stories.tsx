import { useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { Snackbar } from './snackbar'

const copy = {
  ko: { notebook: '여행 단어장', saved: '즐겨찾기에서 해제', add: '즐겨찾기에 추가', removed: '즐겨찾기에서 해제했어요.', undo: '실행 취소', close: '알림 닫기' },
  en: { notebook: 'Travel vocabulary', saved: 'Remove from favorites', add: 'Add to favorites', removed: 'Removed from favorites.', undo: 'Undo', close: 'Dismiss notification' },
  ja: { notebook: '旅行の単語帳', saved: 'お気に入りから外す', add: 'お気に入りに追加', removed: 'お気に入りから外しました。', undo: '元に戻す', close: '通知を閉じる' },
}

function FavoritePreview({ undoable = true }: { undoable?: boolean }) {
  const text = copy[useLocale()]
  const trigger = useRef<HTMLButtonElement>(null)
  const [state, setState] = useState<'saved' | 'removed' | 'dismissed'>('saved')
  return <>
    <div className="flex max-w-lg flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-4">
      <span className="font-semibold">{text.notebook}</span>
      <Button ref={trigger} variant="outline" data-testid="notebook-favorite-toggle"
        onClick={() => setState(state === 'saved' ? 'removed' : 'saved')}>{state === 'saved' ? text.saved : text.add}</Button>
    </div>
    <Snackbar message={state === 'removed' ? text.removed : null}
      dismissLabel={text.close} onDismiss={() => setState('dismissed')} returnFocusRef={trigger}
      {...(undoable ? { action: { label: text.undo, onClick: () => setState('saved') } } : { durationMs: 5000 })} />
  </>
}
export default { title: 'UI/Feedback/Snackbar', component: Snackbar } satisfies Meta<typeof Snackbar>
export const Undo = { render: () => <FavoritePreview /> } satisfies StoryObj
export const MessageOnly = { render: () => <FavoritePreview undoable={false} /> } satisfies StoryObj
