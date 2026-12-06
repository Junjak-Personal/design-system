import { flushSync } from 'react-dom'

/** Commit both views inside the browser's snapshot callback, then restore keyboard focus. */
export function transitionView(update: () => void, focus?: () => void) {
  function commit() {
    flushSync(update)
    focus?.()
  }
  if (typeof document === 'undefined' || !document.startViewTransition ||
    !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    commit()
    return
  }
  const transition = document.startViewTransition(commit)
  // The DOM update still commits when rapid navigation skips a snapshot.
  void transition.ready.catch(() => {})
  return transition
}
