import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from '../ui/button'

export type TabItem<Value extends string = string> = {
  value: Value
  label: string
  panel: ReactNode
  disabled?: boolean
}

export function Tabs<Value extends string>({ label, items, value, onValueChange }: {
  label: string
  items: readonly TabItem<Value>[]
  value: Value
  onValueChange: (value: Value) => void
}) {
  const id = useId()
  const list = useRef<HTMLDivElement>(null)
  const enabled = items.filter(item => !item.disabled)
  const selected = enabled.find(item => item.value === value) ?? enabled[0]

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, current: Value) {
    const index = enabled.findIndex(item => item.value === current)
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    let nextIndex: number
    switch (event.key) {
      case 'Home': nextIndex = 0; break
      case 'End': nextIndex = enabled.length - 1; break
      case 'ArrowLeft': nextIndex = index + (rtl ? 1 : -1); break
      case 'ArrowRight': nextIndex = index + (rtl ? -1 : 1); break
      default: return
    }
    event.preventDefault()
    const next = (nextIndex + enabled.length) % enabled.length
    if (enabled[next].value !== selected?.value) onValueChange(enabled[next].value)
    list.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')[next]?.focus()
  }

  if (!items.length) return null
  return <div className="min-w-0">
    <div ref={list} role="tablist" aria-label={label}
      className="flex min-w-0 gap-1 overflow-x-auto rounded-lg border border-border bg-muted p-1">
      {items.map((item, index) => <Button key={item.value} type="button" role="tab" variant="outline"
        id={id + '-tab-' + index} aria-controls={id + '-panel-' + index}
        aria-selected={selected?.value === item.value} tabIndex={selected?.value === item.value ? 0 : -1}
        disabled={item.disabled} data-testid={'tabs-section-select-' + index}
        className="relative h-11 border-border bg-background px-4 text-muted-foreground shadow-none aria-selected:border-primary aria-selected:bg-accent aria-selected:text-foreground aria-selected:after:absolute aria-selected:after:inset-x-4 aria-selected:after:bottom-1 aria-selected:after:border-b-2 aria-selected:after:border-primary"
        onKeyDown={event => moveFocus(event, item.value)}
        onClick={event => {
          if (document.activeElement !== event.currentTarget) event.currentTarget.focus()
          if (item.value !== selected?.value) onValueChange(item.value)
        }}>{item.label}</Button>)}
    </div>
    {items.map((item, index) => <div key={item.value} role="tabpanel" hidden={item.value !== selected?.value}
      id={id + '-panel-' + index} aria-labelledby={id + '-tab-' + index} tabIndex={0}
      className="mt-4 min-w-0 rounded-md focus-visible:outline-2 focus-visible:outline-ring">
      {item.panel}
    </div>)}
  </div>
}
