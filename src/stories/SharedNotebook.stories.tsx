import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../locale'
import { AdaptiveDialog } from '../components/layout'
import { AvatarGroup } from '../components/ui/avatar'
import { Badge, CountBadge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { StatusDot } from '../components/ui/status-dot'
import { Tag, TagInput } from '../components/tags'

const copy = {
  ko: { title: '산책에서 만난 단어', shared: '공유 단어장', synced: '동기화 완료', tags: '태그', defaults: ['자연', '산책'],
    empty: '등록한 태그가 없습니다.', edit: '태그 편집', cancel: '취소', save: '저장', editors: '편집자', count: '단어', more: (n: number) => '외 ' + n + '명' },
  en: { title: 'Words from a walk', shared: 'Shared notebook', synced: 'Synced', tags: 'Tags', defaults: ['Nature', 'Walks'],
    empty: 'No tags yet.', edit: 'Edit tags', cancel: 'Cancel', save: 'Save', editors: 'Editors', count: 'Words', more: (n: number) => n + ' more' },
  ja: { title: '散歩で出会った単語', shared: '共有単語帳', synced: '同期済み', tags: 'タグ', defaults: ['自然', '散歩'],
    empty: 'タグはまだありません。', edit: 'タグを編集', cancel: 'キャンセル', save: '保存', editors: '編集者', count: '単語', more: (n: number) => 'ほか' + n + '人' },
}
const people = ['Jun', 'Aki', 'Sol', 'Min'].map(name => ({ id: name, name }))
const words = ['木漏れ日', '若葉', '並木']

function Notebook({ text }: { text: typeof copy.ko }) {
  const [tags, setTags] = useState(text.defaults)
  const [draft, setDraft] = useState<string[] | null>(null)
  return <article className="mx-auto grid max-w-xl gap-5 rounded-xl border bg-card p-5 sm:p-7">
    <header>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold">{text.title}</h1><Badge tone="info">{text.shared}</Badge>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <StatusDot tone="success" label={text.synced} />
        <AvatarGroup size="sm" label={text.editors} people={people} limit={3} overflowLabel={text.more} />
      </div>
    </header>
    <section className="border-t pt-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="font-semibold">{text.tags}</h2>
        <Button variant="outline" size="sm" onClick={() => setDraft([...tags])} data-testid="notebook-tags-edit">{text.edit}</Button>
      </div>
      {tags.length ? <ul className="flex flex-wrap gap-1.5">{tags.map(tag =>
        <li key={tag} className="max-w-full"><Tag label={tag} /></li>)}</ul>
        : <p className="text-sm text-muted-foreground">{text.empty}</p>}
    </section>
    <section className="border-t pt-4">
      <h2 className="flex items-center gap-2 font-semibold">{text.count}<CountBadge count={words.length} tone="neutral" /></h2>
      <ul lang="ja" className="mt-2 divide-y">{words.map(word => <li key={word} className="py-2">{word}</li>)}</ul>
    </section>
    <AdaptiveDialog open={draft !== null} onOpenChange={open => { if (!open) setDraft(null) }} title={text.edit} closeLabel={text.cancel} footer={<>
        <Button variant="outline" onClick={() => setDraft(null)} data-testid="notebook-tags-cancel">{text.cancel}</Button>
        <Button data-testid="notebook-tags-save" onClick={() => { if (draft) setTags(draft); setDraft(null) }}>{text.save}</Button>
      </>}>
      {draft && <TagInput value={draft} onValueChange={setDraft} label={text.tags} />}
    </AdaptiveDialog>
  </article>
}
function Example() {
  const locale = useLocale()
  return <Notebook key={locale} text={copy[locale]} />
}
export default { title: 'Examples/App/Shared Notebook', component: Example } satisfies Meta<typeof Example>
export const Default: StoryObj<typeof Example> = {}
