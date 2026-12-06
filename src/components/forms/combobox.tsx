import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Icon } from '@iconify/react'
import check from '@iconify-icons/material-symbols/check'
import expand from '@iconify-icons/material-symbols/expand-more'
import { cn } from '../../lib/utils'
import styles from './picker-calendar.module.css'

export interface ComboboxOption<Value extends string = string> {
  value: Value
  label: string
  disabled?: boolean
}

export interface ComboboxProps<Value extends string = string> {
  label: string
  placeholder: string
  name?: string
  options: readonly ComboboxOption<Value>[]
  value: Value | null
  onValueChange: (value: Value) => void
  disabled?: boolean
  className?: string
}

export function Combobox<Value extends string>({ label, placeholder, name, options, value, onValueChange, disabled, className }: ComboboxProps<Value>) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const typed = useRef({ prefix: '', time: 0 })
  const [candidate, setCandidate] = useState<Value | null>(null)
  const enabled = options.filter(option => !option.disabled)
  const selected = options.find(option => option.value === value)
  const current = enabled.find(option => option.value === candidate) ?? enabled.find(option => option.value === value) ?? enabled[0]
  const open = candidate !== null && !!current && !disabled
  const activeIndex = options.indexOf(current)

  function close() {
    typed.current.prefix = ''
    setCandidate(null)
  }

  function commit(option: ComboboxOption<Value>) {
    if (option.disabled) return
    close()
    if (option.value !== value) onValueChange(option.value)
  }

  useLayoutEffect(() => {
    const popup = list.current
    const button = trigger.current
    if (!popup || !button) return
    if (!open) {
      if (popup.matches(':popover-open')) popup.hidePopover()
      return
    }
    popup.showPopover()
    function position() {
      if (!popup || !button) return
      const rect = button.getBoundingClientRect()
      const below = window.innerHeight - rect.bottom - 8
      const above = rect.top - 8
      const flip = below < Math.min(240, popup.scrollHeight + 2) && above > below
      popup.style.width = rect.width + 'px'
      popup.style.maxHeight = Math.max(0, Math.min(240, flip ? above : below)) + 'px'
      popup.style.left = Math.max(4, Math.min(rect.left, window.innerWidth - popup.offsetWidth - 4)) + 'px'
      popup.style.top = (flip ? rect.top - popup.offsetHeight - 4 : rect.bottom + 4) + 'px'
    }
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !popup?.contains(event.target) && !button?.contains(event.target)) close()
    }
    position()
    const observer = new ResizeObserver(position)
    observer.observe(button)
    observer.observe(popup)
    window.addEventListener('resize', position)
    document.addEventListener('scroll', position, true)
    document.addEventListener('pointerdown', outside, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', position)
      document.removeEventListener('scroll', position, true)
      document.removeEventListener('pointerdown', outside, true)
      if (popup.matches(':popover-open')) popup.hidePopover()
    }
  }, [open])

  useLayoutEffect(() => {
    if (open) list.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' })
    else if (candidate !== null) setCandidate(null)
  }, [open, candidate, activeIndex])

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    if (!current || event.nativeEvent.isComposing || event.ctrlKey || event.metaKey || event.altKey) return
    const key = event.key
    const index = enabled.indexOf(current)
    const now = performance.now()
    const previousPrefix = now - typed.current.time < 600 ? typed.current.prefix : ''
    if (key === 'Tab') { close(); return }
    if (key === 'Escape') {
      if (!open) return
      event.preventDefault()
      event.stopPropagation()
      close()
      return
    }
    if (key === 'Enter' || (key === ' ' && (!open || !previousPrefix))) {
      event.preventDefault()
      if (open) commit(current)
      else setCandidate(current.value)
      return
    }
    if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End') {
      event.preventDefault()
      typed.current.prefix = ''
      let next = index
      if (key === 'Home') next = 0
      if (key === 'End') next = enabled.length - 1
      if (key === 'ArrowDown' && open) next = Math.min(index + 1, enabled.length - 1)
      if (key === 'ArrowUp') next = open ? Math.max(0, index - 1) : selected ? index : enabled.length - 1
      setCandidate(enabled[next].value)
      return
    }
    if (key.length !== 1) return
    event.preventDefault()
    const letter = key.toLocaleLowerCase()
    const prefix = previousPrefix + letter
    const repeating = [...prefix].every(character => character === letter)
    const query = repeating ? letter : prefix
    typed.current = { prefix, time: now }
    const start = repeating && (open || selected) ? index + 1 : index
    for (let i = 0; i < enabled.length; i++) {
      const option = enabled[(start + i) % enabled.length]
      if (option.label.toLocaleLowerCase().startsWith(query)) {
        setCandidate(option.value)
        return
      }
    }
  }

  return <div className={cn('grid min-w-0 gap-2', className)}>
    <label htmlFor={id} id={id + '-label'} className="text-sm font-medium">{label}</label>
    <button type="button" id={id} ref={trigger} role="combobox" aria-labelledby={id + '-label'}
      aria-controls={id + '-options'} aria-haspopup="listbox" aria-expanded={open}
      aria-activedescendant={open ? id + '-option-' + activeIndex : undefined} disabled={disabled || !enabled.length}
      className={cn(styles.trigger, 'justify-between')} data-populated={!!selected} data-testid="combobox-list-toggle"
      onClick={() => open ? close() : setCandidate(current?.value ?? null)} onKeyDown={navigate} onBlur={close}>
      <span>{selected?.label ?? placeholder}</span><Icon icon={expand} aria-hidden="true" />
    </button>
    {name && <input type="hidden" name={name} value={selected?.value ?? ''} disabled={disabled || !enabled.length} />}
    <ul ref={list} popover="manual" role="listbox" id={id + '-options'} aria-labelledby={id + '-label'}
      className={cn(styles.popover, styles.optionList)} onMouseDown={event => event.preventDefault()}>
      {options.map((option, index) => <li key={option.value} role="option" id={id + '-option-' + index}
        aria-selected={value === option.value} aria-disabled={option.disabled || undefined}
        data-testid={'combobox-option-select-' + index} data-active={open && index === activeIndex}
        className="flex min-h-10 items-center justify-between gap-2 px-3 py-2 text-sm wrap-anywhere aria-disabled:cursor-not-allowed aria-disabled:opacity-50 not-aria-disabled:cursor-pointer not-aria-disabled:hover:bg-muted data-[active=true]:bg-secondary"
        onClick={() => commit(option)}>
        {option.label}{value === option.value && <Icon icon={check} aria-hidden="true" className="size-4 shrink-0" />}
      </li>)}
    </ul>
  </div>
}
