import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { ContextMenu, TreeView, WorkspaceSidebar } from './index'

const copy = {
  ko: { title:'메모 목록', folder:'탐방 기록', note:'양조장 방문', other:'다음 여행', close:'목록 닫기', open:'목록 열기', resize:'목록 너비 조절', actions:'작업', favorite:'즐겨찾기', unfavorite:'즐겨찾기 해제' },
  en: { title:'Notebooks', folder:'Field notes', note:'Brewery visit', other:'Next trip', close:'Close navigation', open:'Open navigation', resize:'Resize navigation', actions:'Actions', favorite:'Add favorite', unfavorite:'Remove favorite' },
  ja: { title:'ノート一覧', folder:'探訪記録', note:'酒蔵訪問', other:'次の旅行', close:'一覧を閉じる', open:'一覧を開く', resize:'一覧の幅を変更', actions:'操作', favorite:'お気に入りに追加', unfavorite:'お気に入りを解除' },
}

function NotebookWorkspace() {
  const text = copy[useLocale()]
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [width, setWidth] = useState(272)
  const [expanded, setExpanded] = useState(['notes'])
  const [selected, setSelected] = useState('visit')
  const [favorites, setFavorites] = useState<string[]>([])
  const documents = [{ id:'visit', label:text.note }, { id:'trip', label:text.other }]
  const nodes = [{ id:'notes', label:text.folder, children:documents }]
  function select(id: string) { setSelected(id); setOpen(false) }
  const active = [...nodes, ...documents].find(item => item.id === selected)
  return <div className="flex min-h-80 min-w-0 rounded-xl border border-border">
    <WorkspaceSidebar label={text.title} closeLabel={text.close} resizeLabel={text.resize} header={text.title}
      open={open} collapsed={collapsed} width={width} onWidthChange={setWidth} onOpenChange={setOpen}>
      <TreeView label={text.title} items={nodes} selected={selected} expanded={expanded}
        onExpandedChange={setExpanded} onSelect={select}
        renderLabel={({node}) => <ContextMenu label={node.label + ' · ' + text.actions} items={[
          {id:'favorite',label:favorites.includes(node.id) ? text.unfavorite : text.favorite,
            onSelect:() => setFavorites(ids => ids.includes(node.id) ? ids.filter(id => id !== node.id) : [...ids,node.id])}
        ]}><span>{favorites.includes(node.id) && '★ '}{node.label}</span></ContextMenu>} />
    </WorkspaceSidebar>
    <section className="min-w-0 flex-1 p-4">
      <Button variant="outline" aria-expanded={open} className="lg:hidden" data-testid="notebook-nav-open" onClick={() => setOpen(true)}>{text.open}</Button>
      <Button variant="outline" aria-expanded={!collapsed} className="hidden lg:inline-flex" data-testid="notebook-nav-toggle"
        onClick={() => setCollapsed(!collapsed)}>{collapsed ? text.open : text.close}</Button>
      <h2 className="mt-4 text-xl font-semibold">{active?.label}</h2>
    </section>
  </div>
}

const meta = {title:'UI/Navigation/Workspace Sidebar', component:NotebookWorkspace} satisfies Meta<typeof NotebookWorkspace>
export default meta
type Story = StoryObj<typeof meta>
export const FolderNavigation: Story = {}
