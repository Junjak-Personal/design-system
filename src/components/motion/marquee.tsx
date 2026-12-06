import { useState } from 'react'
import { Button } from '../ui/button'
import { useLocale } from '../../locale'
import styles from './marquee.module.css'

const controls = {
  ko: { pause: '흐름 멈추기', play: '다시 흐르게 하기' },
  en: { pause: 'Pause scrolling', play: 'Resume scrolling' },
  ja: { pause: 'スクロールを停止', play: 'スクロールを再開' },
}

export function Marquee({ label, items }: { label: string; items: readonly string[] }) {
  const [paused, setPaused] = useState(false)
  const text = controls[useLocale()]
  if (!items.length) return null
  const row = items.map((item, index) => <li key={index} dir="auto" className="rounded-md border bg-card px-3 py-1.5 text-sm">{item}</li>)
  return <section aria-label={label} className="grid min-w-0 gap-2">
    <div className={styles.viewport} data-paused={paused}>
      <div className={styles.track}>
        <ul aria-label={label} className={styles.row}>{row}</ul>
        <ul aria-hidden="true" className={styles.row}>{row}</ul>
      </div>
    </div>
    <Button variant="outline" size="sm" className="hidden justify-self-end motion-safe:inline-flex"
      data-testid="marquee-motion-toggle" onClick={() => setPaused(current => !current)}>{paused ? text.play : text.pause}</Button>
  </section>
}
