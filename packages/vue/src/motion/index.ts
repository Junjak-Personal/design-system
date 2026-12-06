import { nextTick } from 'vue'
export { default as CountUp } from './CountUp.vue'
export { default as Marquee } from './Marquee.vue'
export { default as MotionEntrance } from './MotionEntrance.vue'
export { default as MotionHighlight } from './MotionHighlight.vue'
export { default as ScrollProgress } from './ScrollProgress.vue'
export { default as ScrollReveal } from './ScrollReveal.vue'
export type * from './model'

export function transitionView(update: () => void, focus?: () => void) {
  const commit = async () => { update(); await nextTick(); focus?.() }
  if (typeof document === 'undefined' || !document.startViewTransition || !matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    void commit()
    return
  }
  const transition = document.startViewTransition(commit)
  void transition.ready.catch(() => {})
  return transition
}
