import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import check from '@iconify-icons/material-symbols/check'
import chevron from '@iconify-icons/material-symbols/expand-more'
import { Button } from './button'

export type DropdownMenuItem = {
  id: string
  label: string
  onSelect: () => void
  disabled?: boolean
  destructive?: boolean
  checked?: boolean
}

function enabledItems(menu: HTMLDivElement) {
  return Array.from(menu.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'))
}

export function DropdownMenu({ label, items, disabled, align = 'start', triggerIcon }: {
  label: string
  items: readonly DropdownMenuItem[]
  align?: 'start' | 'end'
  triggerIcon?: ReactNode
  disabled?: boolean
}) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const entry = useRef<'first' | 'last'>('first')
  const [open, setOpen] = useState(false)
  const unavailable = disabled || !items.some(item => !item.disabled)

  useLayoutEffect(() => {
    const anchor = trigger.current
    const box = menu.current
    if (!open || !anchor || !box) return
    if (unavailable) { box.hidePopover(); return }

    function position(button: HTMLButtonElement, panel: HTMLDivElement) {
      const bounds = button.getBoundingClientRect()
      const margin = 8
      const gap = 4
      const width = document.documentElement.clientWidth
      const below = window.innerHeight - bounds.bottom - margin - gap
      const above = bounds.top - margin - gap
      const flip = panel.scrollHeight + 2 > below && above > below
      panel.style.maxHeight = Math.max(1, flip ? above : below) + 'px'
      const alignRight = (getComputedStyle(button).direction === 'rtl') === (align === 'start')
      const start = alignRight ? bounds.right - panel.offsetWidth : bounds.left
      panel.style.left = Math.max(margin, Math.min(start, width - margin - panel.offsetWidth)) + 'px'
      panel.style.top = Math.max(margin, flip ? bounds.top - gap - panel.offsetHeight : bounds.bottom + gap) + 'px'
    }
    const reposition = () => position(anchor, box)
    reposition()
    const buttons = enabledItems(box)
    const initial = entry.current === 'last' ? buttons.at(-1) : buttons[0]
    initial?.focus({ preventScroll: true })
    initial?.scrollIntoView({ block: 'nearest' })
    entry.current = 'first'
    const observer = new ResizeObserver(reposition)
    observer.observe(anchor)
    observer.observe(box)
    window.addEventListener('resize', reposition)
    document.addEventListener('scroll', reposition, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', reposition)
      document.removeEventListener('scroll', reposition, true)
    }
  }, [open, unavailable, align])

  function closeAndFocusTrigger() {
    menu.current?.hidePopover()
    trigger.current?.focus({ preventScroll: true })
  }

  function onMenuKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation() }
      closeAndFocusTrigger()
      return
    }
    const buttons = enabledItems(event.currentTarget)
    const index = buttons.findIndex(button => button === document.activeElement)
    let next: HTMLButtonElement | undefined
    switch (event.key) {
      case 'Home': next = buttons[0]; break
      case 'End': next = buttons.at(-1); break
      case 'ArrowDown': next = buttons[(index + 1) % buttons.length]; break
      case 'ArrowUp': next = buttons[(index - 1 + buttons.length) % buttons.length]; break
      default: {
        if (event.key.length !== 1 || event.key === ' ' || event.ctrlKey || event.metaKey ||
          event.altKey || event.nativeEvent.isComposing) return
        const ordered = [...buttons.slice(index + 1), ...buttons.slice(0, index + 1)]
        next = ordered.find(button => button.textContent.trim().toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()))
      }
    }
    if (next) { event.preventDefault(); next.focus() }
  }

  return <>
    <Button ref={trigger} id={id + '-trigger'} variant="outline" size={triggerIcon ? 'icon-touch' : 'default'} aria-label={label} popoverTarget={id}
      aria-haspopup="menu" aria-expanded={open} aria-controls={id} disabled={unavailable}
      className="min-h-11 aria-expanded:border-ring aria-expanded:bg-accent"
      data-testid="dropdown-menu-open" onKeyDown={event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        event.preventDefault()
        entry.current = event.key === 'ArrowUp' ? 'last' : 'first'
        if (!menu.current?.matches(':popover-open')) event.currentTarget.click()
      }}>{triggerIcon ? <span aria-hidden="true">{triggerIcon}</span> : <>{label}<Icon icon={chevron} aria-hidden="true" /></>}</Button>
    <div ref={menu} id={id} popover="auto" role="menu" aria-labelledby={id + '-trigger'}
      className="fixed inset-auto m-0 w-56 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-lg border border-border bg-card p-1 text-card-foreground shadow-md"
      onToggle={event => setOpen(event.newState === 'open')} onKeyDown={onMenuKey}
      onBlur={event => {
        const target = event.relatedTarget
        if (target instanceof Node && target !== trigger.current && !event.currentTarget.contains(target)) {
          event.currentTarget.hidePopover()
        }
      }}>
      {items.map((item, index) => <Button key={item.id} role={item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'} aria-checked={item.checked} tabIndex={-1}
        variant="outline" disabled={item.disabled}
        className={'my-0.5 flex min-h-10 h-auto w-full justify-start whitespace-normal break-words border-border bg-card px-3 text-start shadow-none focus-visible:bg-accent ' +
          (item.destructive ? 'mt-2 text-destructive' : '')}
        data-testid={'dropdown-item-select-' + index} onClick={() => {
          closeAndFocusTrigger()
          item.onSelect()
        }}>{item.label}{item.checked && <Icon icon={check} aria-hidden="true" className="ms-auto" />}</Button>)}
    </div>
  </>
}
