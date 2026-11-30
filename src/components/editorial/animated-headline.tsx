import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'
import styles from './editorial.module.css'

const graphemes = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : undefined

export function AnimatedHeadline({ as: Heading = 'h2', text, direction = 'up', delayMs = 0, className, ...props }:
  Omit<ComponentProps<'h2'>, 'children'> & {
    as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
    text: string
    direction?: 'up' | 'left'
    delayMs?: number
  }) {
  const runs = text.split(/(\s+)/u).map(run => ({
    text: run,
    glyphs: graphemes ? Array.from(graphemes.segment(run), item => item.segment) : Array.from(run),
  }))
  const count = runs.reduce((sum, run) => sum + run.glyphs.length, 0)
  let position = 0
  return <Heading {...props} className={cn(styles.headline, className)} data-direction={direction} aria-label={text}>
    <span aria-hidden="true" key={direction + text}>{runs.map((run, runIndex) => {
      const start = position
      position += run.glyphs.length
      if (!run.text.trim()) return run.text
      return <span className={styles.run} key={runIndex}>
        {run.glyphs.map((glyph, index) => <span key={index} className={styles.glyph}
          style={{ animationDelay: Math.max(0, delayMs) + (start + index) * 300 / count + 'ms' }}>{glyph}</span>)}
      </span>
    })}</span>
  </Heading>
}
