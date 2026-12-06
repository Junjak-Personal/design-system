import { useEffect, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Avatar } from './avatar'
import { Button } from './button'
import { Skeleton } from './skeleton'

const copy = {
  ko: { heading: '단어장 편집자', loading: '편집자를 불러오는 중', ready: '편집자 목록을 불러왔습니다.', reload: '다시 불러오기', names: ['김하늘', '이솔'] },
  en: { heading: 'Word list editors', loading: 'Loading editors', ready: 'Editors loaded.', reload: 'Reload', names: ['Robin Kim', 'Sol Lee'] },
  ja: { heading: '単語帳の編集者', loading: '編集者を読み込み中', ready: '編集者を読み込みました。', reload: '再読み込み', names: ['佐藤 葵', '田中 澪'] },
}

function Editors() {
  const text = copy[useLocale()]
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!loading) return
    const timer = window.setTimeout(() => setLoading(false), 1500)
    return () => window.clearTimeout(timer)
  }, [loading])

  return <section className="grid w-full max-w-sm gap-4">
    <h2 className="text-lg font-semibold">{text.heading}</h2>
    <div role="status" className="sr-only">{loading ? text.loading : text.ready}</div>
    <ul aria-label={text.heading} aria-busy={loading} className="divide-y rounded-lg border bg-card">
      {text.names.map((name, index) => <li key={name} aria-hidden={loading || undefined} className="flex min-h-14 items-center gap-3 px-4 py-2">
        {loading ? <><Skeleton className="size-9 rounded-full" /><Skeleton className={index === 0 ? 'w-24' : 'w-16'} /></>
          : <><span aria-hidden="true"><Avatar name={name} /></span><span className="text-sm font-medium">{name}</span></>}
      </li>)}
    </ul>
    <Button type="button" variant="outline" aria-disabled={loading} data-testid="skeleton-list-reload"
      className="justify-self-end aria-disabled:opacity-50" onClick={() => setLoading(true)}>{text.reload}</Button>
  </section>
}

const meta = { title: 'UI/Feedback/Skeleton', component: Skeleton, tags: ['autodocs'] } satisfies Meta<typeof Skeleton>
export default meta
export const LoadingToContent: StoryObj<typeof Skeleton> = { render: () => <Editors /> }
