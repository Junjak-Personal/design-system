import { useState, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import arrow from '@iconify-icons/material-symbols/chevron-right'
import { Button } from '../ui/button'
import { toggleTreeItem, treeKey, treeRowClick, treeTabStop, visibleTreeRows, type TreeNode, type TreeRow } from './tree-model'

export function TreeView({ label, items, expanded, selected, onExpandedChange, onSelect, renderRow, renderLabel, renderActions }: {
  label: string
  items: readonly TreeNode[]
  expanded: readonly string[]
  selected?: string
  onExpandedChange: (ids: string[]) => void
  onSelect: (id: string) => void
  renderRow?: (row: TreeRow, toggle: () => void) => ReactNode
  renderLabel?: (row: TreeRow) => ReactNode
  renderActions?: (row: TreeRow) => ReactNode
}) {
  const [focused, setFocused] = useState<string>()
  const rows = visibleTreeRows(items, expanded)
  const tabStop = treeTabStop(rows, focused, selected)
  const toggle = (id: string) => onExpandedChange(toggleTreeItem(expanded, id))
  return <div role="tree" aria-label={label} className="grid min-w-0 gap-1">
    {rows.map((row, i) => <div key={row.node.id} role="treeitem" tabIndex={tabStop === row.node.id ? 0 : -1}
      aria-label={row.node.label} aria-level={row.level} aria-posinset={row.position} aria-setsize={row.size}
      aria-expanded={row.expanded} aria-selected={row.node.id === selected} data-testid={'tree-item-select-' + i}
      className="flex min-h-11 min-w-0 items-center gap-2 rounded-md border border-border bg-card pe-2 text-start outline-offset-2 aria-selected:bg-accent"
      style={{paddingInlineStart: row.level - 1 + .5 + 'rem'}}
      onFocus={() => setFocused(row.node.id)}
      onClick={e => treeRowClick(e.nativeEvent, e.currentTarget, () => onSelect(row.node.id))}
      onKeyDown={e => treeKey(e.nativeEvent, e.currentTarget, rows, i, toggle, onSelect)}>
      {renderRow ? renderRow(row, () => { if (row.expanded !== undefined) toggle(row.node.id) }) : <>
      {row.expanded !== undefined && <Button type="button" variant="outline" size="icon-sm" tabIndex={-1} aria-expanded={row.expanded}
        aria-label={row.node.label} data-testid={'tree-folder-toggle-' + i}
        onClick={() => toggle(row.node.id)}><Icon icon={arrow} aria-hidden="true" className={row.expanded ? 'rotate-90' : 'rtl:rotate-180'} /></Button>}
      <div className="min-w-0 flex-1 truncate">{renderLabel ? renderLabel(row) : row.node.label}</div>
      {renderActions && <span data-tree-action="">{renderActions(row)}</span>}
      </>}
    </div>)}
  </div>
}
