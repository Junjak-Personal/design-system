import { useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from 'react'
import type { LatLngTuple, Map as LeafletMap } from 'leaflet'
import { useLocale } from './locale'
import { Button } from './components/ui/button'
import { Spinner } from './components/ui/spinner'
import styles from './components/maps/route-map.module.css'

import { mapLabels as copy, project, valid, type Coordinate, type RouteMapStop } from './components/maps/route-model'
export type { RouteMapStop } from './components/maps/route-model'
export type RouteMapTiles = { url: string; attribution: ReactNode; maxZoom?: number }
export type RouteMapProps = {
  label: string
  stops: readonly RouteMapStop[]
  /** Supply ordered photo or track coordinates when the route differs from the stop order. */
  route?: readonly Coordinate[]
  tiles?: RouteMapTiles
  selectedId?: string | null
  onSelect?: (id: string) => void
  className?: string
}

const osm: RouteMapTiles = {
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: <a href="https://www.openstreetmap.org/copyright" rel="noreferrer" target="_blank">© OpenStreetMap contributors</a>,
  maxZoom: 19,
}
function fit(map: LeafletMap, points: LatLngTuple[]) {
  const size = map.getSize()
  if (points.length && size.x && size.y) {
    map.fitBounds(points, { padding: [Math.min(48, size.x / 5), Math.min(52, size.y / 5)], maxZoom: 15, animate: false })
  }
}

type Engine = { api: typeof import('leaflet'); map: LeafletMap }

function Canvas({ label, stops, route, tiles, selectedId, onSelect }: {
  label: string; stops: readonly RouteMapStop[]; route?: readonly Coordinate[]; tiles: RouteMapTiles
  selectedId: string | null; onSelect: (id: string) => void
}) {
  const text = copy[useLocale()]
  const host = useRef<HTMLDivElement>(null)
  const [engine, setEngine] = useState<Engine | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [zoom, setZoom] = useState(0)
  const pins = useRef(new Map<string, HTMLButtonElement>())
  const locations = useMemo(() => project(stops, stops[0].longitude), [stops])
  const path = useMemo(() => route ? project(route.filter(valid), locations[0][1]) : locations, [route, locations])
  const bounds = useMemo(() => path === locations ? locations : locations.concat(path), [locations, path])
  // Controlled parents often create fresh arrays on selection. Preserve keyboard focus and zoom
  // until the actual marker content or coordinates change.
  const geometryKey = JSON.stringify([stops.map(({ id, label }) => [id, label]), locations, path])
  const boundsKey = JSON.stringify(bounds)
  const currentBounds = useEffectEvent(() => bounds)
  const select = useEffectEvent(onSelect)
  const maxZoom = tiles.maxZoom ?? 19

  useEffect(() => {
    const node = host.current
    if (!node) return
    let disposed = false
    let map: LeafletMap | undefined
    let observer: ResizeObserver | undefined
    let timeout: number | undefined
    setStatus('loading')
    setEngine(null)
    async function open(container: HTMLDivElement) {
      const api = await import('leaflet')
      if (disposed) return
      const instance = api.map(container, { attributionControl: false, zoomControl: false, scrollWheelZoom: false,
        zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false, minZoom: 1, maxZoom })
      map = instance
      const tileset = api.tileLayer(tiles.url, { maxZoom })
      let loaded = 0
      let errors = 0
      tileset.on('loading', () => { loaded = 0; errors = 0 })
      tileset.on('tileload', () => {
        if (disposed) return
        loaded++
        window.clearTimeout(timeout)
        setStatus('ready')
      })
      tileset.on('tileerror', () => { errors++ })
      tileset.on('load', () => {
        if (!disposed && errors && !loaded && !tileset.getContainer()?.querySelector('.leaflet-tile-loaded')) {
          window.clearTimeout(timeout)
          setStatus('failed')
        }
      })
      instance.on('zoomend', () => setZoom(instance.getZoom()))
      // A hidden panel may mount at width zero. Fit as soon as it acquires a size.
      let width = 0
      let height = 0
      const resize = () => {
        if (disposed || (width === container.clientWidth && height === container.clientHeight)) return
        width = container.clientWidth
        height = container.clientHeight
        instance.invalidateSize({ pan: false })
        fit(instance, currentBounds())
      }
      tileset.addTo(instance)
      resize()
      observer = new ResizeObserver(resize)
      observer.observe(container)
      setEngine({ api, map: instance })
    }
    timeout = window.setTimeout(() => setStatus('failed'), 15000)
    void open(node).catch(() => { if (!disposed) setStatus('failed') })
    return () => {
      disposed = true
      window.clearTimeout(timeout)
      observer?.disconnect()
      map?.remove()
    }
  }, [tiles.url, maxZoom, attempt])

  const draw = useEffectEvent(({ api, map }: Engine) => {
    const layer = api.layerGroup().addTo(map)
    if (path.length > 1) {
      api.polyline(path, { color: '#fff', weight: 6, opacity: 0.9, interactive: false }).addTo(layer)
      api.polyline(path, { className: styles.route, weight: 3, dashArray: '7 5', interactive: false }).addTo(layer)
    }
    stops.forEach((stop, index) => {
      const pin = document.createElement('button')
      pin.type = 'button'
      pin.className = styles.pin
      pin.textContent = String(index + 1)
      pin.setAttribute('aria-label', (index + 1) + '. ' + stop.label)
      pin.dataset.testid = 'route-map-pin-select-' + index
      pin.onclick = event => { event.stopPropagation(); select(stop.id) }
      const marker = api.marker(locations[index], { keyboard: false, interactive: false,
        icon: api.divIcon({ className: styles.marker, html: pin, iconSize: [32, 32], iconAnchor: [16, 16] }) }).addTo(layer)
      const wrapper = marker.getElement()
      if (wrapper) wrapper.removeAttribute('aria-hidden')
      pins.current.set(stop.id, pin)
    })
    return () => { pins.current.clear(); layer.remove() }
  })
  useEffect(() => {
    if (engine) return draw(engine)
  }, [engine, geometryKey])

  useEffect(() => {
    if (engine) fit(engine.map, currentBounds())
  }, [engine, boundsKey])

  const highlight = useEffectEvent((map: LeafletMap) => {
    stops.forEach((stop, index) => {
      const active = selectedId === stop.id
      pins.current.get(stop.id)?.setAttribute('aria-pressed', String(active))
      if (active && map.getZoom() !== undefined) map.panInside(locations[index], { padding: [24, 24], animate: false })
    })
  })
  useEffect(() => {
    if (engine) highlight(engine.map)
  }, [engine, selectedId, geometryKey])

  return <div className={styles.frame}>
    <div ref={host} role="region" aria-label={label} inert={status === 'failed'} className={styles.canvas} />
    {status !== 'failed' && <>
      <div className={styles.tools}>
        <Button variant="outline" size="sm" disabled={!engine} data-testid="route-map-bounds-fit" onClick={() => engine && fit(engine.map, bounds)}>{text.fit}</Button>
        <Button variant="outline" size="icon-sm" disabled={!engine || zoom >= maxZoom} aria-label={text.zoomIn} title={text.zoomIn} data-testid="route-map-zoom-in" onClick={() => engine?.map.zoomIn()}>+</Button>
        <Button variant="outline" size="icon-sm" disabled={!engine || zoom <= 1} aria-label={text.zoomOut} title={text.zoomOut} data-testid="route-map-zoom-out" onClick={() => engine?.map.zoomOut()}>−</Button>
      </div>
      <div className={styles.credit}>{tiles.attribution}</div>
    </>}
    {status === 'loading' && <div className={styles.loading} role="status"><Spinner />{text.loading}</div>}
    {status === 'failed' && <div className={styles.fallback}><p role="alert">{text.failed}</p>
      <Button size="sm" variant="outline" data-testid="route-map-tiles-retry" onClick={() => setAttempt(v => v + 1)}>{text.retry}</Button></div>}
  </div>
}

export function RouteMap({ label, stops, route, tiles = osm, selectedId, onSelect, className }: RouteMapProps) {
  const text = copy[useLocale()]
  const points = useMemo(() => stops.filter(valid), [stops])
  const [localId, setLocalId] = useState<string | null>(null)
  const active = selectedId === undefined ? localId : selectedId
  function choose(id: string) {
    if (selectedId === undefined) setLocalId(id)
    onSelect?.(id)
  }
  return <section aria-label={label} className={className}>
    {!points.length ? <p role="status" className="rounded-lg border bg-card p-5 text-sm">{text.empty}</p> :
      <div className="overflow-hidden rounded-xl border bg-card text-card-foreground">
        <Canvas label={label} stops={points} route={route} tiles={tiles} selectedId={active} onSelect={choose} />
        <ol aria-label={text.list} className="divide-y border-t">{points.map((point, index) =>
          <li key={point.id}><button type="button" aria-pressed={active === point.id} data-testid={'route-map-stop-select-' + index}
            className={styles.stop} onClick={() => choose(point.id)}>
            <span className={styles.number}>{index + 1}</span>
            {point.thumbnail && <img src={point.thumbnail} alt="" loading="lazy" className="size-10 rounded-md object-cover" />}
            <span className="min-w-0 flex-1 font-medium wrap-anywhere">{point.label}</span>
            <span className="text-xs text-muted-foreground tabular-nums">{point.latitude.toFixed(4)}, {point.longitude.toFixed(4)}</span>
          </button></li>)}</ol>
      </div>}
  </section>
}
