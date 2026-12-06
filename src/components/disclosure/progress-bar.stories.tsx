import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { ProgressBar } from './progress-bar'

const copy = {
  ko: { progress: '단어 복습', next: '단어 복습 완료', reset: '다시 시작', done: '복습을 마쳤습니다.', syncing: '단어장을 동기화하는 중' },
  en: { progress: 'Word review', next: 'Mark word reviewed', reset: 'Start again', done: 'Review complete.', syncing: 'Syncing your word list' },
  ja: { progress: '単語の復習', next: '復習済みにする', reset: '最初から', done: '復習が終わりました。', syncing: '単語帳を同期中' },
}

function ReviewExample() {
  const text = copy[useLocale()]
  const [reviewed, setReviewed] = useState(0)
  const total = 4
  return <div className="grid max-w-lg gap-3">
    <ProgressBar label={text.progress} value={reviewed} max={total} />
    <div role="status" className="text-sm text-muted-foreground empty:sr-only">{reviewed === total && text.done}</div>
    <div className="flex flex-wrap justify-end gap-2">
      <Button variant="outline" disabled={reviewed === 0} onClick={() => setReviewed(0)} data-testid="review-progress-reset">{text.reset}</Button>
      <Button disabled={reviewed === total} onClick={() => setReviewed(value => Math.min(total, value + 1))} data-testid="review-word-complete">{text.next}</Button>
    </div>
  </div>
}

function SyncExample() {
  return <ProgressBar label={copy[useLocale()].syncing} className="max-w-lg" />
}

const meta = { title: 'UI/Feedback/Progress Bar', component: ProgressBar, tags: ['autodocs'] } satisfies Meta<typeof ProgressBar>
export default meta
type Story = StoryObj<typeof ProgressBar>
export const Review: Story = { args: { label: '' }, render: () => <ReviewExample /> }
export const Indeterminate: Story = { args: { label: '' }, render: () => <SyncExample /> }
