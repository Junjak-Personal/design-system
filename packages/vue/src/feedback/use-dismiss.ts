import { ref, watchEffect } from 'vue'

/** Timers restart after user interaction and pause when the page is hidden. */
export function useDismissTimer(revision: () => string | number | null, duration: () => number | undefined, paused: () => boolean, dismiss: () => void) {
  const hovered = ref(false)
  const focused = ref(false)
  watchEffect(onCleanup => {
    const key = revision()
    const delay = duration()
    if (key === null || !delay || delay <= 0 || !Number.isFinite(delay) || paused() || hovered.value || focused.value || typeof document === 'undefined') return
    let timer: ReturnType<typeof setTimeout> | undefined
    function schedule() {
      clearTimeout(timer)
      if (!document.hidden) timer = setTimeout(dismiss, delay)
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    onCleanup(() => { clearTimeout(timer); document.removeEventListener('visibilitychange', schedule) })
  }, { flush: 'post' })
  function blur(event: FocusEvent) {
    focused.value = event.currentTarget instanceof HTMLElement && event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)
  }
  return { hovered, focused, blur }
}
