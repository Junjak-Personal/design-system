import type { ReactNode, Ref } from 'react'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { Spinner } from '../ui/spinner'
import { mapLabels, valid, type MapFrameOptions } from './route-model'
import styles from './route-map.module.css'
import { cn } from '../../lib/utils'

export function MapFrame({ label, status, stops = [], canvasRef, onRetry, className, children }: MapFrameOptions & {
  canvasRef?: Ref<HTMLDivElement>
  onRetry?: () => void
  className?: string
  children?: ReactNode
}) {
  const text = mapLabels[useLocale()]
  const locations = stops.filter(valid)
  return <section aria-label={label} className={cn(styles.frame, className)}>
    <div ref={canvasRef} className={styles.canvas} inert={status !== 'ready'} />
    {status === 'loading' && <div className={styles.loading} role="status"><Spinner />{text.loading}</div>}
    {status === 'failed' && <div className={styles.frameFallback}>
      <p role="alert">{text.failed}</p>
      {locations.length ? <ol aria-label={text.list}>{locations.map(stop =>
        <li key={stop.id}>{stop.label} <small>{stop.latitude}, {stop.longitude}</small></li>)}</ol> : <p>{text.empty}</p>}
      {onRetry && <Button variant="outline" data-testid="map-frame-load-retry" onClick={onRetry}>{text.retry}</Button>}
    </div>}
    {status === 'ready' && children}
  </section>
}
