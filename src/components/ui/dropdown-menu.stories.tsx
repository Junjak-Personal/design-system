import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Button } from './button'
import { DropdownMenu } from './dropdown-menu'

const copy = {
  ko: { title: '서울숲 산책', actions: '노트 작업', pin: '상단에 고정', unpin: '고정 해제', archive: '보관함으로 이동', duplicate: '사본 만들기', pinned: '고정됨', archived: '보관함에 있음', restore: '노트 복원', copies: '사본 수', note: '나무 사이로 빛이 들던 오후.' },
  en: { title: 'A walk in Seoul Forest', actions: 'Note actions', pin: 'Pin note', unpin: 'Unpin note', archive: 'Archive note', duplicate: 'Make a copy', pinned: 'Pinned', archived: 'Archived', restore: 'Restore note', copies: 'Copies', note: 'Afternoon sunlight through the trees.' },
  ja: { title: 'ソウルの森を歩く', actions: 'ノートの操作', pin: '先頭に固定', unpin: '固定を解除', archive: 'アーカイブへ移動', duplicate: 'コピーを作成', pinned: '固定済み', archived: 'アーカイブ済み', restore: 'ノートを戻す', copies: 'コピー数', note: '木々の間から光が差し込む午後。' },
}

function NoteMenu({ pinnedInitially = false }: { pinnedInitially?: boolean }) {
  const text = copy[useLocale()]
  const [pinned, setPinned] = useState(pinnedInitially)
  const [archived, setArchived] = useState(false)
  const [copies, setCopies] = useState(0)
  return <article className="mx-auto grid max-w-lg gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <h2 className="text-lg font-semibold">{text.title}</h2>
      {archived ? <Button variant="outline" onClick={() => setArchived(false)} data-testid="dropdown-note-restore">{text.restore}</Button> :
        <DropdownMenu label={text.actions} items={[
          { id: 'pin', label: pinned ? text.unpin : text.pin, onSelect: () => setPinned(!pinned) },
          { id: 'archive', label: text.archive, disabled: pinned, onSelect: () => setArchived(true) },
          { id: 'copy', label: text.duplicate, onSelect: () => setCopies(count => count + 1) },
        ]} />}
    </div>
    <p>{text.note}</p>
    <p role="status" className="text-sm text-muted-foreground">
      {[pinned && text.pinned, archived && text.archived, copies > 0 && text.copies + ' ' + copies].filter(Boolean).join(' · ')}
    </p>
  </article>
}

const meta = { title: 'UI/Navigation/Dropdown Menu', component: NoteMenu } satisfies Meta<typeof NoteMenu>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const WithDisabledAction: Story = { args: { pinnedInitially: true } }
