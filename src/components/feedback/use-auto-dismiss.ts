import { useEffect, useEffectEvent } from 'react'

/** A new message or renewed interaction gives the reader the full reading time. */
export function useAutoDismiss(content: string | number | null, durationMs: number | undefined, paused: boolean, onDismiss: () => void) {
  const dismiss = useEffectEvent(onDismiss)
  useEffect(() => {
    if (content === null || !durationMs || durationMs <= 0 || !Number.isFinite(durationMs) || paused) return
    let timer: number | undefined
    function schedule() {
      window.clearTimeout(timer)
      if (!document.hidden) timer = window.setTimeout(() => dismiss(), durationMs)
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [content, durationMs, paused])
}
