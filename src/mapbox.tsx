import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { openMapbox, type MapboxRouteOptions } from './components/maps/mapbox-engine'
import { geometryKey, mapLabels, routeGeometry, type Coordinate, type RouteControls, type RouteMapStop, type RouteStatus } from './components/maps/route-model'
import { Button } from './components/ui/button'
import { Spinner } from './components/ui/spinner'
import { useLocale } from './locale'
import styles from './components/maps/route-map.module.css'

export type { MapboxRouteOptions, RouteMapStop }
export type MapboxRouteMapProps = MapboxRouteOptions & {
  label: string
  stops: readonly RouteMapStop[]
  route?: readonly Coordinate[]
  selectedId?: string | null
  onSelect?: (id: string) => void
  className?: string
}

export function MapboxRouteMap({ label, stops, route, selectedId, onSelect, className, mapStyle, accessToken, maxZoom = 19 }: MapboxRouteMapProps) {
  const text = mapLabels[useLocale()]
  const host = useRef<HTMLDivElement>(null)
  const engine = useRef<RouteControls | undefined>(undefined)
  const [status, setStatus] = useState<RouteStatus>('loading')
  const [zoom, setZoom] = useState(1)
  const [attempt, setAttempt] = useState(0)
  const [localId, setLocalId] = useState<string | null>(null)
  const active = selectedId === undefined ? localId : selectedId
  const geometry = routeGeometry(stops, route)
  const geometryId = geometryKey(geometry)
  const hasPoints = geometry.points.length > 0
  function choose(id: string) {
    if (selectedId === undefined) setLocalId(id)
    onSelect?.(id)
  }
  const onPin = useEffectEvent(choose)
  const draw = useEffectEvent(() => { engine.current?.update(geometry); engine.current?.select(active) })
  useEffect(() => {
    if (!host.current) return
    const abort = new AbortController()
    setStatus('loading')
    void openMapbox(host.current, { mapStyle, accessToken, maxZoom }, {
      choose: id => onPin(id), status: setStatus, zoom: setZoom,
    }, abort.signal).then(instance => {
      if (abort.signal.aborted) { instance?.remove(); return }
      engine.current = instance
      draw()
    }).catch(() => { if (!abort.signal.aborted) setStatus('failed') })
    return () => { abort.abort(); engine.current?.remove(); engine.current = undefined }
  }, [hasPoints, mapStyle, accessToken, maxZoom, attempt])
  useEffect(() => draw(), [geometryId])
  useEffect(() => engine.current?.select(active), [active])
  return <section aria-label={label} className={className}>
    {!hasPoints ? <p role="status" className="rounded-lg border bg-card p-5">{text.empty}</p> :
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className={styles.frame}>
          <div ref={host} role="region" aria-label={label} inert={status === 'failed'} className={styles.canvas} />
          {status !== 'failed' && <div className={styles.tools}>
            <Button variant="outline" size="sm" disabled={status !== 'ready'} data-testid="route-map-bounds-fit" onClick={() => engine.current?.fit()}>{text.fit}</Button>
            <Button variant="outline" size="icon-sm" disabled={status !== 'ready' || zoom >= maxZoom} aria-label={text.zoomIn} data-testid="route-map-zoom-in" onClick={() => engine.current?.zoomBy(1)}>+</Button>
            <Button variant="outline" size="icon-sm" disabled={status !== 'ready' || zoom <= 1} aria-label={text.zoomOut} data-testid="route-map-zoom-out" onClick={() => engine.current?.zoomBy(-1)}>−</Button>
          </div>}
          {status === 'loading' && <div className={styles.loading} role="status"><Spinner />{text.loading}</div>}
          {status === 'failed' && <div className={styles.fallback}><p role="alert">{text.failed}</p><Button variant="outline" data-testid="route-map-tiles-retry" onClick={() => setAttempt(n => n + 1)}>{text.retry}</Button></div>}
        </div>
        <ol aria-label={text.list} className="divide-y border-t">{geometry.points.map((point,i) => <li key={point.id}>
          <button type="button" className={styles.stop} aria-pressed={active === point.id} data-testid={'route-map-stop-select-' + i} onClick={() => choose(point.id)}>
            <span className={styles.number}>{i + 1}</span>
            {point.thumbnail && <img src={point.thumbnail} alt="" loading="lazy" className="size-10 rounded-md object-cover" />}
            <span className="flex-1">{point.label}</span><span className="text-xs tabular-nums">{point.latitude.toFixed(4)}, {point.longitude.toFixed(4)}</span>
          </button></li>)}</ol>
      </div>}
  </section>
}
