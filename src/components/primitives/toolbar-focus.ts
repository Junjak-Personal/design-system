/** Install one tab stop on browsers without native focusgroup navigation. */
export function bindToolbar(toolbar: HTMLElement) {
  if ('focusGroup' in HTMLElement.prototype) return

  let current: HTMLButtonElement | undefined
  const original = new Map<HTMLButtonElement, string | null>()

  function restore(button: HTMLButtonElement, value: string | null) {
    if (value === null) button.removeAttribute('tabindex')
    else button.setAttribute('tabindex', value)
  }

  function sync(preferred = current) {
    const buttons = Array.from(toolbar.querySelectorAll('button')).filter(button =>
      button.closest('[role="toolbar"], [role="dialog"], [popover], [role="menu"], [role="listbox"]') === toolbar)
    const enabled = buttons.filter(button => !button.matches(':disabled') && !button.closest('[inert], [hidden], [aria-hidden="true"]')
      && button.getClientRects().length > 0 && getComputedStyle(button).visibility === 'visible')
    current = preferred && enabled.includes(preferred) ? preferred : enabled[0]
    for (const [button, value] of original) {
      if (!buttons.includes(button)) {
        restore(button, value)
        original.delete(button)
      }
    }
    for (const button of buttons) {
      if (!original.has(button)) original.set(button, button.getAttribute('tabindex'))
      button.tabIndex = button === current ? 0 : -1
    }
    return enabled
  }

  function onKey(event: KeyboardEvent) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        !(event.target instanceof HTMLButtonElement)) return
    const buttons = sync(event.target)
    const index = buttons.indexOf(event.target)
    if (index < 0) return
    const rtl = getComputedStyle(toolbar).direction === 'rtl'
    let next: number
    switch (event.key) {
      case 'Home': next = 0; break
      case 'End': next = buttons.length - 1; break
      case 'ArrowLeft': next = index + (rtl ? 1 : -1); break
      case 'ArrowRight': next = index + (rtl ? -1 : 1); break
      default: return
    }
    event.preventDefault()
    const target = buttons[(next + buttons.length) % buttons.length]
    sync(target)
    target.focus()
  }

  function onFocus(event: FocusEvent) {
    if (event.target instanceof HTMLButtonElement && original.has(event.target)) sync(event.target)
  }

  const observer = new MutationObserver(() => sync())
  observer.observe(toolbar, { subtree: true, childList: true, attributes: true,
    attributeFilter: ['disabled', 'hidden', 'inert', 'aria-hidden', 'class', 'style'] })
  const size = new ResizeObserver(() => sync())
  size.observe(toolbar)
  sync()
  toolbar.addEventListener('focusin', onFocus)
  toolbar.addEventListener('keydown', onKey)
  return () => {
    observer.disconnect()
    size.disconnect()
    toolbar.removeEventListener('focusin', onFocus)
    toolbar.removeEventListener('keydown', onKey)
    for (const [button, value] of original) restore(button, value)
  }
}
