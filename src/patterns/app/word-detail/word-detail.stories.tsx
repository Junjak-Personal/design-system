import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { AppHeader } from '../../../components/layout/app-shell'
import { AdaptiveDialog } from '../../../components/layout/adaptive-dialog'
import { Button } from '../../../components/ui/button'
import { useLocale } from '../../../locale'
import { demoCopy, sampleWords } from './fixture'
import { WordDetail, type WordDetailEntry, type WordDetailState } from './index'

type Page =
  | { kind: 'detail'; id: string }
  | { kind: 'all' }
  | { kind: 'tag' | 'book'; id: string }

function Preview({ initialState }: { initialState: WordDetailState['kind'] }) {
  const locale = useLocale()
  const text = demoCopy[locale]
  const [status, setStatus] = useState(initialState)
  const [page, setPage] = useState<Page>({ kind: 'detail', id: 'flower' })
  const [mastered, setMastered] = useState<readonly string[]>([])
  const [bookMembers, setBookMembers] = useState<readonly string[]>([])
  const [adding, setAdding] = useState(false)
  const words = sampleWords(locale).map((word): WordDetailEntry => ({
    ...word, mastered: mastered.includes(word.id),
    source: word.source.kind === 'owned' && bookMembers.includes(word.id)
      ? { kind: 'owned', books: [...word.source.books, { id: 'saved', label: text.saved }] } : word.source,
  }))
  const openList = () => setPage({ kind: 'all' })

  if (page.kind !== 'detail') {
    const visible = words.filter(word => page.kind === 'all' || (page.kind === 'tag'
      ? word.tags.some(tag => tag.id === page.id) : word.source.kind === 'owned' && word.source.books.some(book => book.id === page.id)))
    const collection = [...words.flatMap(word => word.tags), ...words.flatMap(word => word.source.kind === 'owned' ? word.source.books : [])]
    const title = page.kind === 'all' ? text.all : collection.find(item => item.id === page.id)?.label ?? text.all
    return <article lang={locale} className="mx-auto max-w-2xl rounded-xl border bg-card">
      <AppHeader title={title} actions={page.kind !== 'all' && <Button variant="outline" size="sm" onClick={openList} data-testid="word-list-parent-open">{text.all}</Button>} />
      <ul className="grid gap-2 p-4">{visible.map((word, index) => <li key={word.id}>
        <Button variant="outline" className="h-auto w-full justify-between px-4 py-3" data-testid={`word-list-entry-open-${index}`}
          onClick={() => { setPage({ kind: 'detail', id: word.id }); setStatus('ready') }}>
          <span lang="ja">{word.term}</span><span className="font-normal text-muted-foreground">{word.meaning}</span>
        </Button>
      </li>)}</ul>
    </article>
  }
  const index = words.findIndex(word => word.id === page.id)
  const word = words[index]
  const prev = words[index - 1]
  const next = words[index + 1]
  const state: WordDetailState = status === 'ready' ? {
    kind: 'ready', word,
    onPrevious: prev && (() => setPage({ kind: 'detail', id: prev.id })),
    onNext: next && (() => setPage({ kind: 'detail', id: next.id })),
    onOpenTag: id => setPage({ kind: 'tag', id }), onOpenBook: id => setPage({ kind: 'book', id }),
    onToggleMastered: () => {
      setMastered(ids => word.mastered ? ids.filter(id => id !== word.id) : [...ids, word.id])
      if (!word.mastered) setPage(next ? { kind: 'detail', id: next.id } : { kind: 'all' })
    },
    onAddToBook: word.source.kind === 'owned' && !bookMembers.includes(word.id) ? () => setAdding(true) : undefined,
  } : status === 'error' ? { kind: 'error', onRetry: () => setStatus('ready') } : { kind: status }
  return <>
    <WordDetail locale={locale} state={state} onBack={openList} />
    <AdaptiveDialog open={adding} onOpenChange={setAdding} title={text.add} closeLabel={text.close}>
      <Button variant="outline" data-testid="word-detail-book-choose" onClick={() => {
        setBookMembers(ids => [...ids, word.id])
        setAdding(false)
      }}>{text.saved}</Button>
    </AdaptiveDialog>
  </>
}

const meta = {
  title: 'Examples/App/Word Detail', component: Preview,
  args: { initialState: 'ready' },
  argTypes: { initialState: { control: 'select', options: ['ready', 'loading', 'empty', 'error'] } },
  render: ({ initialState }) => <Preview key={initialState} initialState={initialState} />,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Preview>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Loading: Story = { args: { initialState: 'loading' } }
export const Empty: Story = { args: { initialState: 'empty' } }
export const Error: Story = { args: { initialState: 'error' } }
