import { useLocale } from '../../locale'
import { FeedbackState } from '../layout/feedback-state'
import { Button } from '../ui/button'

export type InboxNotification = {
  id: string
  title: string
  description?: string
  timestamp?: { dateTime: string; label: string }
  read: boolean
}

type InboxProps =
  | { state: 'loading' }
  | { state: 'error'; message: string; onRetry: () => void }
  | { state: 'ready'; items: readonly InboxNotification[]; onReadChange: (id: string, read: boolean) => void; onMarkAllRead: () => void }

const copy = {
  ko: { inbox: '알림함', loading: '알림을 불러오는 중', error: '알림을 불러오지 못했어요', retry: '다시 시도', empty: '아직 받은 알림이 없어요',
    count: (n: number) => '안 읽은 알림 ' + n + '개', all: '모두 읽음으로 표시', read: '읽음으로 표시', unread: '안 읽음으로 표시' },
  en: { inbox: 'Notifications', loading: 'Loading notifications', error: 'Could not load notifications', retry: 'Try again', empty: 'No notifications yet',
    count: (n: number) => n + (n === 1 ? ' unread notification' : ' unread notifications'), all: 'Mark all as read', read: 'Mark as read', unread: 'Mark as unread' },
  ja: { inbox: '通知一覧', loading: '通知を読み込み中', error: '通知を読み込めませんでした', retry: '再試行', empty: '通知はまだありません',
    count: (n: number) => '未読の通知 ' + n + ' 件', all: 'すべて既読にする', read: '既読にする', unread: '未読にする' },
}

export function NotificationInbox(props: InboxProps) {
  const text = copy[useLocale()]
  if (props.state === 'loading') return <FeedbackState kind="loading" title={text.loading} />
  if (props.state === 'error') return <FeedbackState kind="error" title={text.error} description={props.message} retryLabel={text.retry} onRetry={props.onRetry} />
  if (!props.items.length) return <FeedbackState kind="empty" title={text.empty} />

  const unread = props.items.filter(item => !item.read).length
  return <section aria-label={text.inbox} className="min-w-0 text-card-foreground">
    <header className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
      <span role="status" aria-atomic="true" className="text-sm font-medium tabular-nums">{text.count(unread)}</span>
      <Button size="sm" variant="outline" aria-disabled={!unread} className="aria-disabled:opacity-50"
        data-testid="inbox-notifications-read-all" onClick={() => { if (unread) props.onMarkAllRead() }}>{text.all}</Button>
    </header>
    <ul className="divide-y">{props.items.map((item, index) => {
      const toggleLabel = item.read ? text.unread : text.read
      return <li key={item.id} className="grid min-w-0 grid-cols-[.5rem_1fr] gap-x-3 py-4">
        <span aria-hidden="true" className={'mt-2 size-2 rounded-full ' + (item.read ? 'border border-input' : 'bg-info')} />
        <div className="grid min-w-0 gap-1">
          <h3 className={'wrap-anywhere ' + (item.read ? 'font-medium' : 'font-semibold')}>{item.title}</h3>
          {item.description && <p className="text-sm wrap-anywhere text-muted-foreground">{item.description}</p>}
          <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            {item.timestamp && <time dateTime={item.timestamp.dateTime} className="text-xs text-muted-foreground">{item.timestamp.label}</time>}
            <Button size="xs" variant="outline" className="ms-auto" aria-label={toggleLabel + ' · ' + item.title}
              data-testid={'inbox-read-toggle-' + index} onClick={() => props.onReadChange(item.id, !item.read)}>{toggleLabel}</Button>
          </div>
        </div>
      </li>
    })}</ul>
  </section>
}
