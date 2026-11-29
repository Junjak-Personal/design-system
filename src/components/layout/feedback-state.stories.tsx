import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { FeedbackState } from './feedback-state'

const copy = {
  ko: { loading: '목록을 불러오는 중', empty: '저장한 항목이 없어요', description: '저장한 항목이 여기에 표시됩니다.', error: '목록을 불러오지 못했어요', retry: '다시 시도' },
  en: { loading: 'Loading items', empty: 'No saved items', description: 'Items you save will appear here.', error: 'Could not load items', retry: 'Try again' },
  ja: { loading: '一覧を読み込み中', empty: '保存した項目はありません', description: '保存した項目がここに表示されます。', error: '一覧を読み込めませんでした', retry: '再試行' },
}
function Preview({ kind }: { kind: 'loading' | 'error' | 'empty' }) {
  const text = copy[useLocale()]
  const [retried, setRetried] = useState(false)
  if (kind === 'error' && !retried) return <FeedbackState kind="error" title={text.error} retryLabel={text.retry} onRetry={() => setRetried(true)} />
  if (kind === 'loading') return <FeedbackState kind="loading" title={text.loading} />
  return <FeedbackState kind="empty" title={text.empty} description={text.description} />
}
const meta = { title: 'UI/Feedback/Feedback State', component: Preview, args: { kind: 'empty' },
  argTypes: { kind: { control: 'inline-radio', options: ['loading', 'error', 'empty'] } },
  render: ({ kind }) => <Preview key={kind} kind={kind} />,
} satisfies Meta<typeof Preview>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Loading: Story = { args: { kind: 'loading' } }
export const Error: Story = { args: { kind: 'error' } }
