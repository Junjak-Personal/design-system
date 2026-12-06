import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Spinner } from '../ui/spinner'
import { rememberRegionHeight, type BusyRegionOptions } from './busy-region-options'
import styles from './layout.module.css'

export function BusyRegion({ busy, label, mode = 'indicator', preserveHeight = true, children }: BusyRegionOptions & { children: ReactNode }) {
  const region = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!busy && preserveHeight && region.current) return rememberRegionHeight(region.current)
  }, [busy, preserveHeight])
  return <div ref={region} className={styles.busyRegion} data-hold-height={busy && preserveHeight}>
    <div aria-busy={busy} inert={busy && mode === 'blocking'}>{children}</div>
    {busy && mode !== 'silent' && <div className={styles.busyOverlay} data-mode={mode} aria-hidden="true">
      <span><Spinner />{mode === 'blocking' && label}</span>
    </div>}
    <span className="sr-only" role="status">{busy ? label : ''}</span>
  </div>
}
