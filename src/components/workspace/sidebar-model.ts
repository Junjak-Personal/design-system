export interface WorkspaceSidebarProps {
  label: string
  closeLabel: string
  resizeLabel: string
  open: boolean
  collapsed?: boolean
  width?: number
  minWidth?: number
  maxWidth?: number
}

export const compactSidebarQuery = '(max-width: 63.99rem)'

export function sidebarSize({width = 272, minWidth = 224, maxWidth = 448}: Pick<WorkspaceSidebarProps,'width'|'minWidth'|'maxWidth'>) {
  const min = Math.max(1, minWidth)
  const max = Math.max(min, maxWidth)
  return {min, max, value: Math.max(min, Math.min(width, max))}
}

export function resizeSidebar(event: PointerEvent, handle: HTMLElement, change: (value: number) => void) {
  if (event.button !== 0 || !event.isPrimary) return
  const panel = handle.parentElement
  if (!panel) return
  event.preventDefault()
  handle.focus()
  handle.setPointerCapture(event.pointerId)
  const origin = panel.getBoundingClientRect()
  const rtl = getComputedStyle(handle).direction === 'rtl'
  const start = event.clientX
  const events = new AbortController()
  handle.addEventListener('pointermove', move => {
    if (move.pointerId === event.pointerId) change(Math.round(origin.width + (move.clientX - start) * (rtl ? -1 : 1)))
  }, {signal:events.signal})
  handle.addEventListener('lostpointercapture', () => events.abort(), {once:true, signal:events.signal})
}

export function sidebarResizeKey(event: KeyboardEvent, el: HTMLElement, size: ReturnType<typeof sidebarSize>, change: (width: number) => void) {
  const step = getComputedStyle(el).direction === 'rtl' ? -16 : 16
  switch (event.key) {
    case 'Home': change(size.min); break
    case 'End': change(size.max); break
    case 'ArrowLeft': change(size.value - step); break
    case 'ArrowRight': change(size.value + step); break
    default: return
  }
  event.preventDefault()
}
