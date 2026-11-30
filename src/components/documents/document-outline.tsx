import { useId, useRef } from 'react'
import { Icon } from '@iconify/react'
import list from '@iconify-icons/material-symbols/format-list-bulleted'
import chevron from '@iconify-icons/material-symbols/chevron-right'
import expanded from '@iconify-icons/material-symbols/expand-more'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import styles from './documents.module.css'

export interface OutlineEntry {
  id: string
  title: string
  level: 1 | 2 | 3 | 4 | 5 | 6
  foldable?: boolean
}

export interface DocumentOutlineProps {
  entries: readonly OutlineEntry[]
  activeId?: string
  collapsedIds: ReadonlySet<string>
  onToggle: (id: string) => void
  onExpandAll: () => void
  onNavigate: (id: string) => void
  disabled?: boolean
}

const copy = {
  ko: { title: '목차·접기', nav: '문서 목차', all: '모두 펼치기', fold: '접기', expand: '펼치기' },
  en: { title: 'Outline and folding', nav: 'Document outline', all: 'Expand all', fold: 'Collapse', expand: 'Expand' },
  ja: { title: '目次・折りたたみ', nav: '文書の目次', all: 'すべて展開', fold: '折りたたむ', expand: '展開' },
}

export function DocumentOutline({ entries, activeId, collapsedIds, onToggle, onExpandAll, onNavigate, disabled }: DocumentOutlineProps) {
  const id = useId()
  const panel = useRef<HTMLDivElement>(null)
  const text = copy[useLocale()]
  return <>
    <Button variant="ghost" size="icon" aria-label={text.title} title={text.title}
      popoverTarget={id} disabled={disabled || entries.length === 0} data-testid="document-outline-open">
      <Icon icon={list} aria-hidden="true" />
    </Button>
    <div ref={panel} id={id} popover="auto" className={styles.outline} data-testid="document-outline-panel">
      <div className="flex items-center justify-between gap-2 border-b px-2 pb-2">
        <h2 className="text-sm font-semibold">{text.title}</h2>
        <Button variant="outline" size="xs" onClick={onExpandAll} disabled={disabled || !collapsedIds.size} data-testid="document-outline-expand-all">{text.all}</Button>
      </div>
      <nav aria-label={text.nav} className="max-h-[50dvh] overflow-y-auto py-1">
        {entries.map((entry, index) => {
          const folded = collapsedIds.has(entry.id)
          return <div key={entry.id} className="flex items-center gap-1 py-0.5" style={{ paddingInlineStart: (entry.level - 1) * 12 }}>
            <Button variant="ghost" size="icon-sm" disabled={disabled || entry.foldable === false}
              aria-label={entry.title + ' · ' + (folded ? text.expand : text.fold)} aria-expanded={!folded}
              data-testid={'document-outline-fold-' + index} onClick={() => onToggle(entry.id)}>
              <Icon icon={folded ? chevron : expanded} aria-hidden="true" />
            </Button>
            <Button variant={activeId === entry.id ? 'secondary' : 'outline'} size="sm" disabled={disabled}
              aria-current={activeId === entry.id ? 'location' : undefined}
              className="min-w-0 flex-1 justify-start" data-testid={'document-outline-jump-' + index}
              onClick={() => { panel.current?.hidePopover(); onNavigate(entry.id) }}>
              <span className="truncate">{entry.title}</span>
            </Button>
          </div>
        })}
      </nav>
    </div>
  </>
}
