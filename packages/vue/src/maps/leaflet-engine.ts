import { markerButton, type RouteEngineEvents, type RouteGeometry, type RouteControls } from '../../../../src/components/maps/route-model'
import styles from '../../../../src/components/maps/route-map.module.css'
import type { LayerGroup } from 'leaflet'

export async function openLeaflet(host: HTMLElement, url: string, maxZoom: number,
  events: RouteEngineEvents, signal: AbortSignal): Promise<RouteControls | undefined> {
  const L = await import('leaflet')
  if (signal.aborted) return
  const map = L.map(host, { minZoom: 1, maxZoom, attributionControl: false, zoomControl: false,
    scrollWheelZoom: false, zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false })
  const tiles = L.tileLayer(url, { maxZoom }).addTo(map)
  let geometry: RouteGeometry | undefined
  let layer: LayerGroup | undefined
  const pins = new Map<string, HTMLButtonElement>()
  let received = 0
  let failed = 0
  const timeout = window.setTimeout(() => events.status('failed'), 15000)
  tiles.on('loading', () => { received = 0; failed = 0 })
  tiles.on('tileload', () => { received++; window.clearTimeout(timeout); events.status('ready') })
  tiles.on('tileerror', () => { failed++ })
  tiles.on('load', () => {
    if (failed && !received && !tiles.getContainer()?.querySelector('.leaflet-tile-loaded')) events.status('failed')
  })
  map.on('zoomend', () => events.zoom(map.getZoom()))
  function fit() {
    const { x, y } = map.getSize()
    if (geometry?.bounds.length && x && y) map.fitBounds(geometry.bounds, {
      padding: [Math.min(48,x/5), Math.min(52,y/5)], maxZoom: Math.min(maxZoom, 15), animate: false,
    })
  }
  const observer = new ResizeObserver(() => { map.invalidateSize({ pan: false }); fit() })
  observer.observe(host)
  return {
    fit, zoomBy: step => map.setZoom(map.getZoom() + step),
    update(next) {
      geometry = next
      layer?.remove()
      pins.clear()
      const group = L.layerGroup().addTo(map)
      layer = group
      if (next.path.length > 1) {
        L.polyline(next.path, { color: '#fff', weight: 6, interactive: false }).addTo(group)
        L.polyline(next.path, { className: styles.route, weight: 3, dashArray: '7 5', interactive: false }).addTo(group)
      }
      next.points.forEach((stop, i) => {
        const button = markerButton(stop, i, styles.pin, events.choose)
        const marker = L.marker(next.locations[i], { interactive: false, keyboard: false,
          icon: L.divIcon({ className: styles.marker, html: button, iconSize: [32,32], iconAnchor: [16,16] }),
        }).addTo(group)
        marker.getElement()?.removeAttribute('aria-hidden')
        pins.set(stop.id, button)
      })
      fit()
    },
    select(id) {
      geometry?.points.forEach((point, i) => {
        const active = point.id === id
        pins.get(point.id)?.setAttribute('aria-pressed', String(active))
        if (active && geometry && map.getZoom() !== undefined) map.panInside(geometry.locations[i], { padding: [24,24], animate: false })
      })
    },
    remove() { window.clearTimeout(timeout); observer.disconnect(); map.remove() },
  }
}
