import { useId, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Icon } from '@iconify/react'
import book from '@iconify-icons/material-symbols/book-outline'
import archive from '@iconify-icons/material-symbols/archive-outline'
import add from '@iconify-icons/material-symbols/add'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { AppHeader, AppShell } from './app-shell'
import { AdaptiveDialog } from './adaptive-dialog'
import { FeedbackState } from './feedback-state'

const copy = {
  ko: { library: '나의 서재', read: '읽을 책', archive: '다 읽은 책', nav: '서재 메뉴', add: '책 추가', title: '책 제목', save: '저장', cancel: '취소', close: '닫기', empty: '아직 다 읽은 책이 없어요', emptyRead: '읽을 책이 없어요', novels: ['은하철도의 밤', '별의 왕자'], finish: '다 읽음', restore: '다시 읽기' },
  en: { library: 'My library', read: 'To read', archive: 'Finished', nav: 'Library navigation', add: 'Add book', title: 'Book title', save: 'Save', cancel: 'Cancel', close: 'Close', empty: 'No finished books yet', emptyRead: 'No books to read', novels: ['Night on the Galactic Railroad', 'The Little Prince'], finish: 'Mark as read', restore: 'Read again' },
  ja: { library: '本棚', read: '読みたい本', archive: '読了', nav: '本棚のメニュー', add: '本を追加', title: '本のタイトル', save: '保存', cancel: 'キャンセル', close: '閉じる', empty: '読了した本はまだありません', emptyRead: '読みたい本はまだありません', novels: ['銀河鉄道の夜', '星の王子さま'], finish: '読了にする', restore: 'もう一度読む' },
}

function Library() {
  const formId = useId()
  const text = copy[useLocale()]
  const [active, setActive] = useState<'read' | 'archive'>('read')
  const [custom, setCustom] = useState<string[]>([])
  const [finished, setFinished] = useState<number[]>([])
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const items = [
    { id: 'read', label: text.read, icon: <Icon icon={book} /> },
    { id: 'archive', label: text.archive, icon: <Icon icon={archive} /> },
  ] as const
  const books = [...text.novels, ...custom].map((title, index) => ({ title, index })).filter(({ index }) => finished.includes(index) === (active === 'archive'))
  return (
    <AppShell brand={text.library} navigationLabel={text.nav} items={items} active={active} onNavigate={setActive}
      header={<AppHeader title={text[active]} description={text.library}
        actions={<Button type="button" variant="ghost" size="icon" aria-label={text.add} title={text.add} data-testid="library-book-add"
          onClick={() => { setDraft(''); setEditing(true) }}><Icon icon={add} /></Button>} />}>
      <div className="mx-auto grid max-w-3xl gap-3 p-5">
        {books.length ? books.map(({ index, title }) => (
          <article key={index} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
            <h2 className="font-semibold">{title}</h2>
            <Button variant="outline" type="button" size="sm" data-testid={`library-book-move-${index}`}
              onClick={() => setFinished(previous => active === 'read' ? [...previous, index] : previous.filter(id => id !== index))}>
              {active === 'read' ? text.finish : text.restore}
            </Button>
          </article>
        )) : <FeedbackState kind="empty" title={active === 'archive' ? text.empty : text.emptyRead} />}
      </div>
      <AdaptiveDialog open={editing} onOpenChange={setEditing} title={text.add} closeLabel={text.close} footer={<>
        <Button type="button" variant="outline" data-testid="library-editor-cancel" onClick={() => setEditing(false)}>{text.cancel}</Button>
        <Button type="submit" form={formId} disabled={!draft.trim()} data-testid="library-editor-save">{text.save}</Button>
      </>}>
        <form id={formId} className="grid gap-4" onSubmit={event => {
          event.preventDefault()
          if (!draft.trim()) return
          setCustom(previous => [...previous, draft.trim()])
          setActive('read')
          setEditing(false)
        }}>
          <label className="grid gap-2 text-sm font-medium">{text.title}
            <Input required value={draft} onChange={event => setDraft(event.target.value)} data-testid="library-title-input" />
          </label>
        </form>
      </AdaptiveDialog>
    </AppShell>
  )
}

const meta = { title: 'UI/Layout/App Shell', component: Library, parameters: { layout: 'fullscreen' } } satisfies Meta<typeof Library>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Navigation: Story = {
  tags: ['verification'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByTestId('library-book-move-0'))
    await userEvent.click(canvas.getByTestId('shell-nav-open-archive'))
    await expect(canvas.getByTestId('shell-nav-open-archive')).toHaveAttribute('aria-current', 'page')
    await expect(canvas.getByTestId('library-book-move-0')).toBeVisible()
  },
}
