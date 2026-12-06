import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { InlineNotice } from './inline-notice'

const copy = {
  ko: { title: '단어장 동기화가 멈췄어요', body: '변경 내용은 이 기기에 저장되어 있어요. 연결을 확인한 뒤 다시 시도하세요.', retry: '다시 시도', done: '단어장을 동기화했어요' },
  en: { title: 'Vocabulary sync paused', body: 'Your changes are saved on this device. Check your connection and try again.', retry: 'Try again', done: 'Vocabulary synced' },
  ja: { title: '単語帳の同期が停止しました', body: '変更内容はこの端末に保存されています。接続を確認してからもう一度お試しください。', retry: '再試行', done: '単語帳を同期しました' },
}

function SyncNotice() {
  const text = copy[useLocale()]
  const [synced, setSynced] = useState(false)
  return <div className="max-w-2xl"><InlineNotice tone={synced ? 'success' : 'error'} title={synced ? text.done : text.title}
    description={synced ? undefined : text.body} action={synced ? undefined : { label: text.retry, onClick: () => setSynced(true) }} /></div>
}
export default { title: 'UI/Feedback/Inline Notice', component: InlineNotice } satisfies Meta<typeof InlineNotice>
export const Retry: StoryObj = { render: () => <SyncNotice /> }
