import type { ComponentProps, CSSProperties } from 'react'
import { cn } from '../../lib/utils'
import styles from './editorial.module.css'

import type { TerminalLine } from './terminal-line'
export type { TerminalLine } from './terminal-line'

export function TerminalSequence({ lines, className, ...props }:
  Omit<ComponentProps<'div'>, 'children'> & { lines: readonly TerminalLine[] }) {
  const stepMs = Math.min(420, 2200 / Math.max(1, lines.length - 1))
  return <div {...props} className={cn(styles.terminal, className)}>
    <div className={styles.bar} aria-hidden="true"><i /><i /><i /></div>
    <pre className={styles.transcript}><code>{lines.map(({ text, kind }, index) => {
      const style: CSSProperties & { '--type-steps': number } = {
        animationDelay: index * stepMs + 'ms',
        '--type-steps': Math.max(1, Array.from(text).length),
      }
      return <span className={styles.line} data-kind={kind} key={index}>{index > 0 && '\n'}
        <span className={styles.lineText} style={style}>{text}</span>
      </span>
    })}</code></pre>
  </div>
}
