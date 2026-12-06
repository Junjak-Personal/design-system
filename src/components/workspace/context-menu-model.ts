export const backLabels = {ko: '이전 메뉴', en: 'Previous menu', ja: '前のメニュー'}

type Action = { id: string; label: string; disabled?: boolean; destructive?: boolean; startGroup?: boolean }
export type ContextMenuAction = Action & (
  | { onSelect: () => void; children?: never }
  | { children: readonly ContextMenuAction[]; onSelect?: never }
)

export function contextItems(items: readonly ContextMenuAction[], path: readonly string[]) {
  let current = items
  for (const id of path) {
    const child = current.find(item => item.id === id)
    if (!child?.children || child.disabled) return []
    current = child.children
  }
  return current
}

export function connectContextMenu(host: HTMLElement, trigger: HTMLButtonElement, menu: HTMLElement,
  onToggle: (open: boolean) => void, onBack: () => boolean) {
  const events = new AbortController()
  const options = { signal: events.signal }
  let location: {x: number; y: number} | undefined
  let hold: ReturnType<typeof setTimeout> | undefined
  let finger: {x: number; y: number} | undefined
  let ignoreClick = false
  let shownEvents: AbortController | undefined
  let observer: ResizeObserver | undefined

  function position() {
    const rect = trigger.getBoundingClientRect()
    const x = location?.x ?? rect.left
    const y = location?.y ?? rect.bottom
    menu.style.left = Math.max(4, Math.min(x, document.documentElement.clientWidth - menu.offsetWidth - 4)) + 'px'
    menu.style.top = Math.max(4, Math.min(y, window.innerHeight - menu.offsetHeight - 4)) + 'px'
  }
  function show(at?: {x: number; y: number}) {
    if (trigger.disabled) return
    location = at
    if (!menu.matches(':popover-open')) menu.showPopover()
    position()
    focusFirst()
  }
  function close() {
    menu.hidePopover()
    trigger.focus({preventScroll: true})
  }
  function buttons() {
    return Array.from(menu.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'))
  }
  function focusFirst() { buttons()[0]?.focus({preventScroll: true}) }
  function cancelHold() {
    clearTimeout(hold)
    finger = undefined
  }
  trigger.addEventListener('click', event => {
    event.stopPropagation()
    if (menu.matches(':popover-open')) close()
    else show()
  }, options)
  host.addEventListener('contextmenu', event => {
    if (trigger.disabled || menu.contains(event.target as Node)) return
    event.preventDefault()
    event.stopPropagation()
    if (finger) ignoreClick = true
    cancelHold()
    show(event.clientX || event.clientY ? {x: event.clientX, y: event.clientY} : undefined)
  }, options)
  host.addEventListener('keydown', event => {
    if (!trigger.disabled && (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey))) {
      event.preventDefault()
      event.stopPropagation()
      show()
    }
  }, options)
  host.addEventListener('pointerdown', event => {
    cancelHold()
    ignoreClick = false
    if (event.pointerType !== 'touch' || trigger.disabled || !event.isPrimary ||
      menu.contains(event.target as Node) || trigger.contains(event.target as Node)) return
    finger = {x: event.clientX, y: event.clientY}
    hold = setTimeout(() => { ignoreClick = true; show(finger) }, 600)
  }, options)
  host.addEventListener('pointermove', event => {
    if (finger && Math.hypot(event.clientX - finger.x, event.clientY - finger.y) > 8) cancelHold()
  }, options)
  host.addEventListener('pointerup', cancelHold, options)
  host.addEventListener('pointercancel', cancelHold, options)
  host.addEventListener('click', event => {
    if (!ignoreClick || menu.contains(event.target as Node)) return
    ignoreClick = false
    event.preventDefault()
    event.stopImmediatePropagation()
  }, {...options, capture: true})
  menu.addEventListener('keydown', event => {
    event.stopPropagation()
    const choices = buttons()
    const index = choices.findIndex(item => item === document.activeElement)
    const rtl = getComputedStyle(menu).direction === 'rtl'
    let next: HTMLButtonElement | undefined
    switch (event.key) {
      case 'Escape': event.preventDefault(); close(); return
      case 'Tab': close(); return
      case rtl ? 'ArrowRight' : 'ArrowLeft':
        if (onBack()) { event.preventDefault(); requestAnimationFrame(focusFirst) }
        return
      case rtl ? 'ArrowLeft' : 'ArrowRight':
        if (choices[index]?.hasAttribute('aria-haspopup')) choices[index].click()
        return
      case 'Home': next = choices[0]; break
      case 'End': next = choices.at(-1); break
      case 'ArrowDown': next = choices[(index + 1) % choices.length]; break
      case 'ArrowUp': next = choices[(index - 1 + choices.length) % choices.length]; break
      default:
        if (event.key.length !== 1 || event.key === ' ' || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return
        next = [...choices.slice(index + 1), ...choices.slice(0, index + 1)].find(el =>
          el.textContent.trim().toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()))
    }
    if (next) { event.preventDefault(); next.focus() }
  }, options)
  menu.addEventListener('toggle', () => {
    const open = menu.matches(':popover-open')
    shownEvents?.abort()
    observer?.disconnect()
    if (open) {
      shownEvents = new AbortController()
      window.addEventListener('resize', position, {signal: shownEvents.signal})
      document.addEventListener('scroll', position, {capture:true, signal: shownEvents.signal})
      observer = new ResizeObserver(position)
      observer.observe(menu)
    }
    onToggle(open)
  }, options)
  return () => { cancelHold(); observer?.disconnect(); shownEvents?.abort(); events.abort() }
}

export const menuPanelStyle = 'fixed inset-auto m-0 w-56 max-w-[calc(100vw-0.5rem)] max-h-[calc(100dvh-0.5rem)] overflow-auto rounded-lg border border-border bg-card p-1 text-card-foreground shadow-md'
export const menuItemStyle = 'my-0.5 flex h-auto min-h-10 w-full justify-start whitespace-normal border-border bg-card px-3 text-start focus-visible:bg-accent'
