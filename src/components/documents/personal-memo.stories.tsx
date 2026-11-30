import { useEffect, useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import note from '@iconify-icons/material-symbols/description-outline'
import { useLocale } from '../../locale'
import { TextareaField } from '../forms/fields'
import { DocumentOutline, SaveStatus, type OutlineEntry, type SaveStatusProps } from './index'

const copy = {
  ko: {
    folder: '독서 노트', title: '주말 산책 기록', edit: '다음 산책을 위한 메모', failure: '연결이 끊어졌습니다.',
    sections: [
      ['강변 길', '다리 아래에서 출발해 물가를 따라 걸었다. 오전에는 자전거가 드물어 풍경을 천천히 살피기 좋았다.'],
      ['돌아보며', '물에 비친 버드나무와 골목 끝의 작은 책방을 기억해 두기로 했다. 다음에는 책 한 권을 가져가자.'],
      ['다음 산책', '돌아오는 길에 발견한 장소나 다음에 챙길 것을 적어 둔다.'],
    ],
  },
  en: {
    folder: 'Reading notes', title: 'Weekend walk', edit: 'Notes for the next walk', failure: 'The connection was interrupted.',
    sections: [
      ['By the river', 'I started under the bridge and followed the water. There were few bikes out that morning and plenty of time to look around.'],
      ['Looking back', 'I want to remember the willows reflected in the water and the small bookshop at the end of the lane. Next time I’ll bring a book.'],
      ['Next walk', 'Leave a note about a place to revisit or something to bring along.'],
    ],
  },
  ja: {
    folder: '読書ノート', title: '週末の散歩', edit: '次の散歩に向けたメモ', failure: '接続が切れました。',
    sections: [
      ['川沿いの道', '橋の下から水辺に沿って歩いた。朝は自転車も少なく、景色をゆっくり眺められた。'],
      ['振り返って', '水に映る柳と、路地の奥にある小さな書店を覚えておこう。今度は本を一冊持っていきたい。'],
      ['次の散歩', '帰り道で見つけた場所や、次回持っていきたいものを書き留めておく。'],
    ],
  },
} as const
const structure = [
  { key: 'river', level: 1 }, { key: 'reflection', level: 2 }, { key: 'next', level: 1 },
] as const

function Notebook({ initialError }: { initialError: boolean }) {
  const text = copy[useLocale()]
  const prefix = useId()
  const entries = structure.map(({ key, level }, index) => ({ id: prefix + '-' + key, level, title: text.sections[index][0] }))
  const [activeId, setActiveId] = useState(entries[0].id)
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set())
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState<'saved' | 'dirty' | 'saving' | 'error'>(initialError ? 'error' : 'saved')
  const scroller = useRef<HTMLDivElement>(null)
  const save: SaveStatusProps = status === 'error'
    ? { status, message: text.failure, onRetry: () => setStatus('saving') } : { status }

  useEffect(() => {
    if (status !== 'dirty' && status !== 'saving') return
    const timer = window.setTimeout(() => setStatus(status === 'dirty' ? 'saving' : 'saved'), status === 'dirty' ? 700 : 450)
    return () => window.clearTimeout(timer)
  }, [status, draft])

  useEffect(() => {
    function handleFind(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.isComposing && event.key.toLowerCase() === 'f') {
        setCollapsed(current => current.size ? new Set() : current)
      }
    }
    window.addEventListener('keydown', handleFind, true)
    return () => window.removeEventListener('keydown', handleFind, true)
  }, [])

  function toggle(id: string) {
    setCollapsed(current => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function navigate(id: string) {
    const entry = entries.find(item => item.id === id)
    if (!entry) return
    flushSync(() => {
      if (entry.level === 2 && collapsed.has(entries[0].id)) setCollapsed(current => {
        const next = new Set(current)
        next.delete(entries[0].id)
        return next
      })
      setActiveId(id)
    })
    const heading = document.getElementById(id)
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }

  function trackScroll() {
    const container = scroller.current
    if (!container) return
    const top = container.getBoundingClientRect().top + 30
    const reached = entries.filter(entry => {
      const heading = document.getElementById(entry.id)
      return heading && heading.getClientRects().length > 0 && heading.getBoundingClientRect().top <= top
    })
    setActiveId(reached.at(-1)?.id ?? entries[0].id)
  }

  function section(entry: OutlineEntry, index: number) {
    const Heading = entry.level === 1 ? 'h2' : 'h3'
    return <section key={entry.id} hidden={entry.level === 2 && collapsed.has(entries[0].id)} className="mt-7">
      <Heading id={entry.id} tabIndex={-1} data-testid={'memo-heading-read-' + index}
        className={'scroll-mt-5 rounded-sm font-semibold tracking-tight ' + (entry.level === 1 ? 'text-xl' : 'text-base')}>{entry.title}</Heading>
      <div hidden={collapsed.has(entry.id)}>
        <p className="mt-2 max-w-prose text-sm leading-7 text-muted-foreground">{text.sections[index][1]}</p>
        {index === 2 && <div className="mt-4"><TextareaField label={text.edit} rows={3} value={draft} data-testid="memo-note-edit"
          onChange={event => { setDraft(event.currentTarget.value); setStatus('dirty') }} /></div>}
      </div>
    </section>
  }

  return <main className="mx-auto w-full max-w-3xl p-2 sm:p-6">
    <div className="overflow-hidden rounded-xl border bg-card">
      <header className="flex min-h-14 items-center gap-2 border-b px-3 sm:px-5">
        <Icon icon={note} aria-hidden="true" className="size-5 shrink-0 text-accent-foreground" />
        <span className="me-auto truncate text-sm text-muted-foreground">{text.folder}</span>
        <SaveStatus {...save} />
        <DocumentOutline entries={entries} activeId={activeId} collapsedIds={collapsed} onToggle={toggle}
          onExpandAll={() => setCollapsed(new Set())} onNavigate={navigate} />
      </header>
      <div ref={scroller} onScroll={trackScroll} tabIndex={0} role="region" aria-label={text.title} data-testid="memo-document-scroll"
        className="h-[min(27rem,64dvh)] overflow-y-auto overscroll-contain">
        <article className="mx-auto max-w-2xl px-5 pt-8 pb-[min(17rem,42dvh)] sm:px-10">
          <h1 className="text-3xl font-bold tracking-tight">{text.title}</h1>
          {entries.map(section)}
        </article>
      </div>
    </div>
  </main>
}

const meta = { title: 'Examples/App/Personal Memo', component: Notebook,
  args: { initialError: false }, argTypes: { initialError: { control: false } }, render: args => <Notebook key={String(args.initialError)} {...args} />,
} satisfies Meta<typeof Notebook>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const RetrySave: Story = { name: '저장 다시 시도', args: { initialError: true } }
