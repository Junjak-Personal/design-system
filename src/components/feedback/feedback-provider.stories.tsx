import { useRef } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { FeedbackProvider, useMessage, useNotification } from './feedback-provider'

const copy = {
  ko: { title: '메시지와 알림', save: '단어장 저장', saved: '단어장을 저장했어요.', loading: '동기화 시작', pending: '단어장을 동기화하는 중…',
    finish: '동기화 완료', done: '동기화를 마쳤어요.', invite: '초대 알림 표시', invitation: '공유 단어장 초대', detail: '서윤님이 「여행 일본어」 단어장에 초대했어요.', accept: '초대 수락', accepted: '초대를 수락했어요.' },
  en: { title: 'Messages and notifications', save: 'Save wordbook', saved: 'Wordbook saved.', loading: 'Start sync', pending: 'Syncing wordbook…',
    finish: 'Finish sync', done: 'Sync complete.', invite: 'Show invitation', invitation: 'Shared wordbook invitation', detail: 'Seoyun invited you to Travel Japanese.', accept: 'Accept invitation', accepted: 'Invitation accepted.' },
  ja: { title: 'メッセージと通知', save: '単語帳を保存', saved: '単語帳を保存しました。', loading: '同期を開始', pending: '単語帳を同期中…',
    finish: '同期を完了', done: '同期が完了しました。', invite: '招待通知を表示', invitation: '共有単語帳への招待', detail: 'ソユンさんが「旅行日本語」に招待しました。', accept: '招待を承認', accepted: '招待を承認しました。' },
}

function Example() {
  const text = copy[useLocale()]
  const message = useMessage()
  const notification = useNotification()
  const loading = useRef<ReturnType<typeof message.loading> | null>(null)
  return <section className="mx-auto grid max-w-lg gap-4 rounded-xl border bg-card p-5">
    <h2 className="text-xl font-semibold">{text.title}</h2>
    <div className="flex flex-wrap justify-end gap-2">
      <Button variant="outline" data-testid="feedback-sync-start" onClick={() => {
        loading.current?.destroy()
        loading.current = message.loading(text.pending)
      }}>{text.loading}</Button>
      <Button variant="outline" data-testid="feedback-sync-finish" onClick={() => {
        if (loading.current) loading.current.update(text.done, { type: 'success' })
        else message.success(text.done)
        loading.current = null
      }}>{text.finish}</Button>
      <Button data-testid="feedback-book-save" onClick={() => message.success(text.saved)}>{text.save}</Button>
    </div>
    <Button variant="bordered" tone="info" className="justify-self-end" data-testid="feedback-invitation-show" onClick={() =>
      notification.create({ title: text.invitation, content: text.detail, action: { label: text.accept, onClick: () => message.success(text.accepted) } })}>
      {text.invite}
    </Button>
  </section>
}
export default { title: 'UI/Feedback/Feedback API', parameters: { controls: { disable: true } } } satisfies Meta
export const Default: StoryObj = { render: () => <FeedbackProvider><Example /></FeedbackProvider> }
