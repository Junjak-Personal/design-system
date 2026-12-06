/// <reference types="geojson" preserve="true" />
import type { MapOptions, Marker } from 'mapbox-gl'
import { markerButton, type RouteControls, type RouteEngineEvents, type RouteGeometry } from './route-model'
import styles from './route-map.module.css'

export type MapboxRouteOptions = {
  accessToken?: string
  mapStyle?: NonNullable<MapOptions['style']>
  maxZoom?: number
}
function lngLat([latitude, longitude]: [number, number]): [number, number] {
  return [longitude, latitude]
}

export async function openMapbox(host: HTMLElement, options: MapboxRouteOptions, events: RouteEngineEvents,
  signal: AbortSignal): Promise<RouteControls | undefined> {
  const { default: gl } = await import('mapbox-gl')
  if (signal.aborted) return
  const maxZoom = options.maxZoom ?? 19
  const map = new gl.Map({
    container: host, accessToken: options.accessToken, style: options.mapStyle ?? 'mapbox://styles/mapbox/streets-v12',
    minZoom: 1, maxZoom, cooperativeGestures: true,
  })
  let current: RouteGeometry | undefined
  let markers: Marker[] = []
  let loaded = false
  const timeout = window.setTimeout(() => events.status('failed'), 15000)
  function fit() {
    if (!current?.bounds.length || !host.clientWidth || !host.clientHeight) return
    const bounds = new gl.LngLatBounds()
    for (const point of current.bounds) bounds.extend(lngLat(point))
    map.fitBounds(bounds, { padding: Math.min(48, host.clientWidth / 5, host.clientHeight / 5),
      maxZoom: Math.min(15, maxZoom), duration: 0 })
  }
  function drawLine() {
    if (!loaded || !current) return
    const id = 'jds-route-line'
    if (map.getLayer(id)) map.removeLayer(id)
    if (map.getSource(id)) map.removeSource(id)
    if (current.path.length < 2) return
    map.addSource(id, { type: 'geojson', data: { type: 'Feature', properties: {},
      geometry: { type: 'LineString', coordinates: current.path.map(lngLat) } } })
    map.addLayer({ id, type: 'line', source: id, paint: { 'line-width': 4, 'line-color': '#366797' } })
  }
  map.on('load', () => {
    if (signal.aborted) return
    loaded = true
    window.clearTimeout(timeout)
    drawLine()
    events.status('ready')
  })
  map.on('error', () => { if (!loaded && !signal.aborted) events.status('failed') })
  map.on('zoomend', () => events.zoom(map.getZoom()))
  const observer = new ResizeObserver(() => { map.resize(); fit() })
  observer.observe(host)
  return {
    fit, zoomBy: step => map.zoomTo(map.getZoom() + step, { duration: 0 }),
    update(geometry) {
      current = geometry
      markers.forEach(marker => marker.remove())
      markers = geometry.points.map((point, i) => {
        const button = markerButton(point, i, styles.pin, events.choose)
        const marker = new gl.Marker({ element: button }).setLngLat(lngLat(geometry.locations[i])).addTo(map)
        button.setAttribute('role', 'button')
        return marker
      })
      drawLine()
      fit()
    },
    select(id) {
      current?.points.forEach((point, i) => {
        const active = point.id === id
        markers[i]?.getElement().setAttribute('aria-pressed', String(active))
        if (active && current && !map.getBounds()?.contains(lngLat(current.locations[i]))) {
          map.panTo(lngLat(current.locations[i]), { duration: 0 })
        }
      })
    },
    remove() {
      window.clearTimeout(timeout)
      observer.disconnect()
      markers.forEach(marker => marker.remove())
      map.remove()
    },
  }
}
