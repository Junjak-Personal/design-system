export type MotionEffect = 'fade' | 'rise' | 'scale'
export interface MotionEntranceProps { effect?: MotionEffect }
export interface ScrollRevealProps extends MotionEntranceProps { delayStep?: 0 | 1 | 2 | 3 }
export interface ScrollProgressProps { label: string; targetRef?: HTMLElement | null }
export interface CountUpProps { value: number; durationMs?: number; format?: Intl.NumberFormat }
