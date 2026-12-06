import { Fragment, useEffect, useEffectEvent, useId, useRef, useState, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import more from '@iconify-icons/material-symbols/more-horiz'
import { Button } from '../ui/button'
import { useLocale } from '../../locale'
import { backLabels, connectContextMenu, contextItems, menuItemStyle, menuPanelStyle, type ContextMenuAction } from './context-menu-model'

export function ContextMenu({ label, backLabel, items, children, onOpenChange }: {
  label: string
  backLabel?: string
  items: readonly ContextMenuAction[]
  children: ReactNode
  onOpenChange?: (open: boolean) => void
}) {
  const locale = useLocale()
  const previous = backLabel ?? backLabels[locale]
  const id = useId()
  const host = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [path, setPath] = useState<string[]>([])
  const visible = contextItems(items, path)
  const back = () => { if (!path.length) return false; setPath(path.slice(0, -1)); return true }
  const goBack = useEffectEvent(back)
  const notify = useEffectEvent((value: boolean) => onOpenChange?.(value))
  useEffect(() => {
    if (!host.current || !trigger.current || !menu.current) return
    return connectContextMenu(host.current, trigger.current, menu.current, value => {
      setOpen(value)
      if (!value) setPath([])
      notify(value)
    }, goBack)
  }, [])
  useEffect(() => {
    if (open) menu.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus()
  }, [open, path])
  function pick(action: ContextMenuAction) {
    if (action.children) setPath([...path, action.id])
    else {
      menu.current?.hidePopover()
      trigger.current?.focus({preventScroll:true})
      action.onSelect()
    }
  }
  return <div ref={host} className="flex min-w-0 items-center gap-1">
    <div className="min-w-0 flex-1">{children}</div>
    <Button ref={trigger} type="button" variant="outline" size="icon-sm" aria-label={label}
      title={label} aria-haspopup="menu" aria-controls={id} aria-expanded={open} disabled={!items.some(item => !item.disabled)}
      data-testid="context-menu-open"><Icon icon={more} aria-hidden="true" /></Button>
    <div id={id} ref={menu} popover="auto" role="menu" aria-label={label} className={menuPanelStyle}>
      {path.length > 0 && <Button type="button" role="menuitem" variant="outline" tabIndex={-1}
        className={menuItemStyle} aria-label={previous} data-testid="context-menu-back"
        onClick={e => {e.stopPropagation(); back()}}>‹ {previous}</Button>}
      {visible.map((action, i) => <Fragment key={action.id}>
        {i > 0 && action.startGroup && <hr role="separator" className="my-1 border-border" />}
        <Button type="button" variant="outline" role="menuitem"
        tabIndex={-1} disabled={action.disabled} aria-haspopup={action.children ? 'menu' : undefined}
        className={menuItemStyle + (action.destructive ? ' mt-2 text-destructive' : '')}
        data-testid={'context-menu-select-' + i} onClick={e => {e.stopPropagation(); pick(action)}}>
        {action.label}{action.children && <span className="ms-auto" aria-hidden="true">›</span>}
      </Button></Fragment>)}
    </div>
  </div>
}
