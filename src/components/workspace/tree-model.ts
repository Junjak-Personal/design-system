export interface TreeNode {
  id: string
  label: string
  children?: readonly TreeNode[]
}

export interface TreeRow {
  node: TreeNode
  parent?: string
  level: number
  position: number
  size: number
  expanded?: boolean
}

export function visibleTreeRows(items: readonly TreeNode[], expanded: readonly string[]) {
  const rows: TreeRow[] = []
  const opened = new Set(expanded)
  function visit(nodes: readonly TreeNode[], level: number, parent?: string) {
    nodes.forEach((node, index) => {
      const isOpen = node.children === undefined ? undefined : opened.has(node.id)
      rows.push({ node, parent, level, position: index + 1, size: nodes.length, expanded: isOpen })
      if (isOpen && node.children) visit(node.children, level + 1, node.id)
    })
  }
  visit(items, 1)
  return rows
}

export function toggleTreeItem(expanded: readonly string[], id: string) {
  return expanded.includes(id) ? expanded.filter(key => key !== id) : [...expanded, id]
}

export function treeTabStop(rows: readonly TreeRow[], focused?: string, selected?: string) {
  return [focused, selected].find(id => id !== undefined && rows.some(row => row.node.id === id)) ?? rows[0]?.node.id
}

export function treeKey(event: KeyboardEvent, el: HTMLElement, rows: readonly TreeRow[], index: number,
  toggle: (id: string) => void, select: (id: string) => void) {
  if (event.target !== el || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return
  const row = rows[index]
  let target: TreeRow | undefined
  const rtl = getComputedStyle(el).direction === 'rtl'
  switch (event.key) {
    case 'Home': target = rows[0]; break
    case 'End': target = rows.at(-1); break
    case 'ArrowUp': target = rows[index - 1]; break
    case 'ArrowDown': target = rows[index + 1]; break
    case rtl ? 'ArrowLeft' : 'ArrowRight':
      if (row.expanded === false) toggle(row.node.id)
      else if (row.expanded && rows[index + 1]?.parent === row.node.id) target = rows[index + 1]
      break
    case rtl ? 'ArrowRight' : 'ArrowLeft':
      if (row.expanded) toggle(row.node.id)
      else target = rows.find(other => other.node.id === row.parent)
      break
    case 'Enter':
    case ' ': select(row.node.id); break
    default:
      if (event.key.length !== 1) return
      target = [...rows.slice(index + 1), ...rows.slice(0, index + 1)]
        .find(other => other.node.label.toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()))
  }
  event.preventDefault()
  const next = target && el.parentElement?.children.item(rows.indexOf(target))
  if (next instanceof HTMLElement) next.focus()
}

export function treeRowClick(event: MouseEvent, el: HTMLElement, select: () => void) {
  if (event.defaultPrevented || (event.target instanceof Element &&
    event.target.closest('a,button,input,select,textarea,[contenteditable="true"],[role="button"],[role="checkbox"],[data-tree-action]'))) return
  el.focus()
  select()
}
