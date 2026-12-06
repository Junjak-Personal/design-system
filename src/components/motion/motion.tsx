import { useEffect, useImperativeHandle, useRef, useState, type ComponentProps, type RefObject } from 'react'
import { cn } from '../../lib/utils'
import styles from './motion.module.css'

export type MotionEffect = 'fade' | 'rise' | 'scale'
export type MotionEntranceProps = ComponentProps<'div'> & { effect?: MotionEffect }
export type ScrollRevealProps = MotionEntranceProps & { delayStep?: 0 | 1 | 2 | 3 }

export function MotionEntrance({ effect = 'fade', className, ...props }: MotionEntranceProps) {
  return <div {...props} data-slot="motion-entrance" data-effect={effect} className={cn(styles.entrance, className)} />
}

export function ScrollReveal({ effect = 'rise', delayStep = 0, className, ref, onAnimationEnd, ...props }: ScrollRevealProps) {
  const element = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<'static' | 'pending' | 'entering'>('static')
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(ref, () => element.current, [])

  useEffect(() => {
    const node = element.current
    if (!node || !window.IntersectionObserver || !window.matchMedia) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (preference.matches || node.matches(':focus-within')) return

    let wasOffscreen = false
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          observer.disconnect()
          if (wasOffscreen) setPhase('entering')
          return
        }
        wasOffscreen = true
      }
      setPhase('pending')
    })
    function showImmediately() {
      observer.disconnect()
      observer.takeRecords()
      setPhase('static')
    }
    observer.observe(node)
    node.addEventListener('focusin', showImmediately)
    preference.addEventListener('change', showImmediately)
    return () => {
      observer.disconnect()
      observer.takeRecords()
      node.removeEventListener('focusin', showImmediately)
      preference.removeEventListener('change', showImmediately)
    }
  }, [])

  return <div {...props} ref={element} data-slot="scroll-reveal" data-effect={effect} data-delay-step={delayStep}
    data-state={phase === 'pending' ? 'pending' : 'visible'}
    className={cn(styles.reveal, phase === 'entering' && styles.entering, className)}
    onAnimationEnd={event => {
      if (event.target === event.currentTarget && phase === 'entering') setPhase('static')
      onAnimationEnd?.(event)
    }} />
}

export type ScrollProgressProps = Omit<ComponentProps<'div'>, 'children'> & {
  label: string
  targetRef?: RefObject<HTMLElement | null>
}

export function ScrollProgress({ label, targetRef, className, ...props }: ScrollProgressProps) {
  const [percent, setPercent] = useState(0)

  useEffect(() => {
    const scroller = targetRef ? targetRef.current : document.scrollingElement ?? document.documentElement
    if (!scroller) return
    const target = targetRef ? scroller : window
    let frame = 0
    const measure = () => {
      frame = 0
      const distance = scroller.scrollHeight - scroller.clientHeight
      const progress = distance > 0 ? scroller.scrollTop / distance : 1
      setPercent(Math.round(Math.max(0, Math.min(1, progress)) * 100))
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    const size = window.ResizeObserver && new ResizeObserver(schedule)
    const watchSize = () => {
      size?.disconnect()
      size?.observe(scroller)
      for (const child of scroller.children) size?.observe(child)
      schedule()
    }
    const children = new MutationObserver(records => {
      if (records.some(record => record.type === 'childList' && record.target === scroller)) watchSize()
      else schedule()
    })
    children.observe(scroller, { childList: true, characterData: true, subtree: true })
    watchSize()
    target.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      size?.disconnect()
      children.disconnect()
      target.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [targetRef])

  return <div {...props} className={cn(styles.progress, className)} data-slot="scroll-progress" data-source={targetRef ? 'element' : 'document'}
    role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
    <span aria-hidden="true" className={styles.fill} style={{ transform: 'scaleX(' + percent / 100 + ')' }} />
  </div>
}

export function MotionHighlight({ className, ...props }: ComponentProps<'mark'>) {
  return <mark {...props} className={cn(styles.highlight, className)} />
}
