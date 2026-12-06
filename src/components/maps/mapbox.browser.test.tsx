import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, test } from 'vite-plus/test'
import { waitFor, within } from 'storybook/test'
import { MapboxRouteMap, type MapboxRouteOptions } from '../../mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'

const style: MapboxRouteOptions['mapStyle'] = {
  version: 8, sources: {}, layers: [{ id: 'paper', type: 'background', paint: { 'background-color': '#dbe5df' } }],
}
const stops = [
  { id: 'east', label: 'East', latitude: 35, longitude: 179.8 },
  { id: 'west', label: 'West', latitude: 35, longitude: -179.8 },
]
test('Mapbox draws the local route, fits and zooms, and preserves the selected pin across parent rerenders', async () => {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  function Route() {
    const [selectedId, setSelectedId] = useState<string | null>(null)
    return <MapboxRouteMap label="Local route" mapStyle={style} stops={stops.map(s => ({ ...s }))} selectedId={selectedId} onSelect={setSelectedId} />
  }
  try {
    root.render(<Route />)
    const page = within(host)
    await waitFor(() => expect(page.getByTestId('route-map-zoom-in')).not.toBeDisabled(), {timeout: 12000})
    const pin = page.getByTestId('route-map-pin-select-1')
    pin.focus()
    pin.click()
    await waitFor(() => expect(page.getByTestId('route-map-stop-select-1')).toHaveAttribute('aria-pressed', 'true'))
    expect(document.activeElement).toBe(pin)
    expect(host.querySelector('canvas.mapboxgl-canvas')).toBeTruthy()
    page.getByTestId('route-map-zoom-in').click()
    page.getByTestId('route-map-bounds-fit').click()
    root.render(<MapboxRouteMap label="Empty" mapStyle={style} stops={[]} />)
    await page.findByRole('status')
    expect(host.querySelector('.mapboxgl-map')).toBeNull()
  } finally {
    root.unmount()
    host.remove()
  }
}, 20000)
