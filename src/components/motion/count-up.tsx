import { useLayoutEffect, useMemo, useRef, type ComponentProps } from 'react'
import { cn } from '../../lib/utils'
import { useLocale } from '../../locale'

export type CountUpProps = Omit<ComponentProps<'span'>, 'children'> & {
  value: number
  durationMs?: number
  format?: Intl.NumberFormat
}

export function CountUp({ value, durationMs = 650, format, className, ...props }: CountUpProps) {
  const locale = useLocale()
  const formatter = useMemo(() => format ?? new Intl.NumberFormat(locale), [format, locale])
  const display = useRef<HTMLSpanElement>(null)
  const current = useRef(0)
  const final = formatter.format(value)

  useLayoutEffect(() => {
    const node = display.current
    if (!node) return
    const preference = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const from = current.current
    let frame = 0
    function finish() {
      cancelAnimationFrame(frame)
      current.current = value
      if (node) node.textContent = final
    }
    if (!preference.matches || !Number.isFinite(value - from) || !Number.isFinite(durationMs) || durationMs <= 0 || from === value) {
      finish()
      return
    }
    const start = performance.now()
    const integral = Number.isInteger(from) && Number.isInteger(value)
    node.textContent = formatter.format(from)
    function tick(now: number) {
      const time = Math.max(0, Math.min(1, (now - start) / durationMs))
      if (time === 1) return finish()
      const next = from + (value - from) * (1 - (1 - time) ** 3)
      current.current = next
      if (node) node.textContent = formatter.format(integral ? Math.round(next) : next)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    preference.addEventListener('change', finish)
    return () => {
      cancelAnimationFrame(frame)
      preference.removeEventListener('change', finish)
    }
  }, [value, durationMs, final, formatter])

  return <span {...props} className={cn('tabular-nums', className)}>
    <span className="sr-only">{final}</span><span ref={display} aria-hidden="true">{final}</span>
  </span>
}
