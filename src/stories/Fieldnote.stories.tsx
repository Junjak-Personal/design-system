import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import add from '@iconify-icons/material-symbols/add'
import book from '@iconify-icons/material-symbols/menu-book-outline'
import home from '@iconify-icons/material-symbols/home-outline'
import {
  AppHeader, AppShell, Button, Card, CardHeader, CardTitle,
  DesignTheme, FeedbackState, PromotionHeader, PromotionHero, TextField,
} from '../index'
import { useLocale } from '../locale'
import { fieldnoteBrand } from './fieldnote-brand'

const text = {
  ko: { intro: '산책의 기록을 한곳에.', desc: '걸으며 발견한 장소를 노트에 담아 보세요.', open: '노트 열기', notes: '산책 노트', new: '기록 추가', home: '앱 소개', nav: '탐색', title: '장소 이름', save: '기록 저장', empty: '첫 산책을 기록해 보세요', cancel: '취소' },
  en: { intro: 'A notebook for your walks.', desc: 'Keep the places you find along the way.', open: 'Open notebook', notes: 'Walking notes', new: 'Add a place', home: 'Overview', nav: 'Navigation', title: 'Place name', save: 'Save note', empty: 'Record your first walk', cancel: 'Cancel' },
  ja: { intro: '散歩の記録をひとつに。', desc: '歩いて見つけた場所をノートに残しましょう。', open: 'ノートを開く', notes: '散歩ノート', new: '記録を追加', home: 'アプリ紹介', nav: 'ナビゲーション', title: '場所の名前', save: '記録を保存', empty: '最初の散歩を記録しましょう', cancel: 'キャンセル' },
}
function Fieldnote({ appearance }: { appearance: 'light' | 'dark' | 'system' }) {
  const locale = useLocale()
  const copy = text[locale]
  const [screen, setScreen] = useState<'home' | 'notes'>('home')
  const [draft, setDraft] = useState<string | null>(null)
  const [notes, setNotes] = useState<string[]>([])
  const open = <Button onClick={() => setScreen('notes')} data-testid="fieldnote-notes-open">{copy.open}</Button>
  return <DesignTheme locale={locale} appearance={appearance} brand={fieldnoteBrand} className="min-h-screen">
    {screen === 'home' ? <>
      <PromotionHeader brand="Fieldnote" brandHref="#fieldnote-home" navLabel={copy.nav} links={[]} />
      <PromotionHero id="fieldnote-home" heading={copy.intro} description={copy.desc} actions={open}
        mark={<Icon icon={book} className="size-16 text-accent-foreground" />} />
    </> : <AppShell brand="Fieldnote" navigationLabel={copy.nav} active={screen} onNavigate={setScreen}
      items={[{ id: 'home', label: copy.home, icon: <Icon icon={home}/> }, { id: 'notes', label: copy.notes, icon: <Icon icon={book}/> }]}
      header={<AppHeader title={copy.notes} actions={<Button variant="ghost" size="icon" aria-label={copy.new} title={copy.new}
        data-testid="fieldnote-note-add" onClick={() => setDraft('')}><Icon icon={add} /></Button>} />}>
      <div className="mx-auto grid max-w-2xl gap-3 p-5">
        {draft !== null && <form className="grid gap-3 rounded-lg border bg-card p-4" onSubmit={event => {
          event.preventDefault()
          if (draft.trim()) { setNotes(current => [...current, draft.trim()]); setDraft(null) }
        }}>
          <TextField name="place" label={copy.title} required value={draft} onChange={e => setDraft(e.target.value)} />
          <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setDraft(null)} data-testid="fieldnote-note-cancel">{copy.cancel}</Button>
            <Button type="submit" disabled={!draft.trim()} data-testid="fieldnote-note-save">{copy.save}</Button></div>
        </form>}
        {!notes.length && draft === null && <FeedbackState kind="empty" title={copy.empty}/>}
        {notes.map((note, index) => <Card key={index}><CardHeader><CardTitle>{note}</CardTitle></CardHeader></Card>)}
      </div>
    </AppShell>}
  </DesignTheme>
}
const meta = { title: 'Examples/Fieldnote/Brand theme', parameters: { layout: 'fullscreen' } } satisfies Meta
export default meta
export const Default: StoryObj<typeof meta> = { name: '기본', render: (_, { globals }) =>
  <Fieldnote appearance={globals.theme === 'dark' || globals.theme === 'light' ? globals.theme : 'system'} /> }
