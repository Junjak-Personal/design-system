import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Checkbox, FormField, Popover, Separator } from './index'

const copy = {
  ko: { title: '지도 연동 메모', note: '지도는 Mapbox로 표시한다. 환경 변수 이름에는 mapbox를 소문자로 쓴다.',
    open: '메모에서 찾기', query: '찾을 내용', matchCase: '대소문자 구분', find: '찾기', count: (n: number) => n + '개 일치' },
  en: { title: 'Map integration notes', note: 'Render the route with Mapbox. Use lowercase mapbox in the environment variable name.',
    open: 'Find in note', query: 'Find text', matchCase: 'Match case', find: 'Find', count: (n: number) => n + (n === 1 ? ' match' : ' matches') },
  ja: { title: '地図連携メモ', note: '地図はMapboxで表示する。環境変数名には小文字のmapboxを使う。',
    open: 'メモを検索', query: '検索する文字列', matchCase: '大文字と小文字を区別', find: '検索', count: (n: number) => n + '件一致' },
}

function FindInNote() {
  const text = copy[useLocale()]
  const [searchInput, setSearchInput] = useState('mapbox')
  const [matchCase, setMatchCase] = useState(false)
  const [appliedQuery, setAppliedQuery] = useState({ term: '', matchCase: false })
  const normalize = (value: string) => appliedQuery.matchCase ? value : value.toLowerCase()
  const count = appliedQuery.term ? normalize(text.note).split(normalize(appliedQuery.term)).length - 1 : 0
  return <article className="grid max-w-lg gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-semibold">{text.title}</h2>
      <Popover label={text.open} align="end" trigger={<Button variant="outline">{text.open}</Button>}>
        {close => <form className="grid w-60 max-w-full gap-3 p-1" onSubmit={event => {
          event.preventDefault()
          setAppliedQuery({ term: searchInput.trim(), matchCase })
          close()
        }}>
          <FormField label={text.query}>{control => <Input {...control} value={searchInput}
            onChange={event => setSearchInput(event.target.value)} data-testid="note-query-input" />}</FormField>
          <Checkbox label={text.matchCase} checked={matchCase} onChange={event => setMatchCase(event.target.checked)} />
          <Separator decorative />
          <Button type="submit" className="justify-self-end" data-testid="note-query-submit">{text.find}</Button>
        </form>}
      </Popover>
    </header>
    <p>{text.note}</p>
    <output className="text-sm text-muted-foreground">{appliedQuery.term && text.count(count)}</output>
  </article>
}

const meta = { title: 'UI/Disclosure/Popover', component: FindInNote } satisfies Meta<typeof FindInNote>
export default meta
export const FindOptions: StoryObj<typeof meta> = {}
