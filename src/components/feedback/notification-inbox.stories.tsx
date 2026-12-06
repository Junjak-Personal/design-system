import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import notifications from '@iconify-icons/material-symbols/notifications-outline'
import { useLocale } from '../../locale'
import { AdaptiveDialog } from '../layout/adaptive-dialog'
import { CountBadge } from '../ui/badge'
import { Button } from '../ui/button'
import { NotificationInbox, type InboxNotification } from './notification-inbox'

const copy = {
  ko: { inbox: '알림함', open: '알림함 열기', close: '닫기', error: '연결을 확인한 뒤 다시 시도하세요.',
    invite: '공유 단어장 초대', invitation: '서윤님이 「여행 일본어」 단어장에 초대했어요.',
    review: '오늘 복습할 단어', reminder: '「기초 한자」 단어 8개를 복습할 시간이에요.', synced: '단어장 동기화 완료' },
  en: { inbox: 'Notifications', open: 'Open notifications', close: 'Close', error: 'Check your connection and try again.',
    invite: 'Shared wordbook invitation', invitation: 'Seoyun invited you to Travel Japanese.',
    review: 'Words due for review', reminder: 'Eight words in Basic Kanji are ready for review.', synced: 'Wordbook synced' },
  ja: { inbox: '通知一覧', open: '通知一覧を開く', close: '閉じる', error: '接続を確認して、もう一度お試しください。',
    invite: '共有単語帳への招待', invitation: 'ソユンさんが「旅行日本語」に招待しました。',
    review: '今日復習する単語', reminder: '「基礎漢字」の8語を復習する時間です。', synced: '単語帳の同期が完了しました' },
}

function Example({ mode = 'inbox' }: { mode?: 'inbox' | 'dialog' | 'error' }) {
  const locale = useLocale()
  const text = copy[locale]
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(mode === 'error')
  const [read, setRead] = useState<ReadonlySet<string>>(() => new Set(['sync']))
  const format = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
  function timestamp(dateTime: string) {
    return { dateTime, label: format.format(new Date(dateTime)) }
  }
  const items: InboxNotification[] = [
    { id: 'invite', title: text.invite, description: text.invitation, timestamp: timestamp('2026-12-02T01:20:00Z'), read: read.has('invite') },
    { id: 'review', title: text.review, description: text.reminder, timestamp: timestamp('2026-12-02T00:00:00Z'), read: read.has('review') },
    { id: 'sync', title: text.synced, timestamp: timestamp('2026-12-01T08:35:00Z'), read: read.has('sync') },
  ]
  const inbox = failed
    ? <NotificationInbox state="error" message={text.error} onRetry={() => setFailed(false)} />
    : <NotificationInbox state="ready" items={items} onReadChange={(id, next) => setRead(previous => {
      const updated = new Set(previous)
      if (next) updated.add(id)
      else updated.delete(id)
      return updated
    })} onMarkAllRead={() => setRead(new Set(items.map(item => item.id)))} />
  if (mode === 'dialog') return <>
    <Button variant="outline" aria-haspopup="dialog" onClick={() => setOpen(true)} data-testid="inbox-panel-open">
      <Icon icon={notifications} aria-hidden="true" />{text.open}<CountBadge count={items.filter(item => !item.read).length} />
    </Button>
    <AdaptiveDialog open={open} onOpenChange={setOpen} title={text.inbox} closeLabel={text.close}>{inbox}</AdaptiveDialog>
  </>
  return <div className="mx-auto grid w-full max-w-lg gap-4 rounded-xl border bg-card p-5">
    <h2 className="text-xl font-semibold">{text.inbox}</h2>{inbox}
  </div>
}
export default { title: 'UI/Feedback/Notification Inbox', component: NotificationInbox,
  parameters: { controls: { disable: true } } } satisfies Meta<typeof NotificationInbox>
export const Default: StoryObj = { render: () => <Example /> }
export const FromBell: StoryObj = { render: () => <Example mode="dialog" /> }
export const Loading: StoryObj = { render: () => <NotificationInbox state="loading" /> }
export const Empty: StoryObj = { render: () => <NotificationInbox state="ready" items={[]} onReadChange={() => {}} onMarkAllRead={() => {}} /> }
export const Retry: StoryObj = { render: () => <Example mode="error" /> }
