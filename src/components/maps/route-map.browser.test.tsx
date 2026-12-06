import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test'
import { userEvent, waitFor, within } from 'storybook/test'
import 'leaflet/dist/leaflet.css'
import { RouteMap } from '../../maps'

const stops = [
  { id: 'park', label: '공원', latitude: 35.715, longitude: 139.773 },
  { id: 'pond', label: '연못', latitude: 35.710, longitude: 139.770 },
]
const tile = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"></svg>')
const tiles = { url: tile, attribution: 'Local test tiles' }

let host: HTMLDivElement
let root: ReturnType<typeof createRoot>
beforeEach(() => {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})
afterEach(() => { root.unmount(); host.remove(); vi.restoreAllMocks() })

test('keyboard pin selection syncs a controlled list without replacing the focused pin or resetting zoom', async () => {
  function Controlled() {
    const [selectedId, setSelectedId] = useState<string | null>(null)
    return <RouteMap label="경로" stops={stops.map(stop => ({ ...stop }))} selectedId={selectedId} onSelect={setSelectedId} tiles={tiles} />
  }
  root.render(<Controlled />)
  const page = within(host)
  const pin = await page.findByRole('button', { name: '1. 공원' })
  await waitFor(() => expect(host.querySelector('.leaflet-tile-loaded')).toBeTruthy())
  const overlay = host.querySelector('.leaflet-overlay-pane path')!
  const initialPath = overlay.getAttribute('d')
  await userEvent.click(page.getByRole('button', { name: '확대' }))
  await waitFor(() => expect(overlay.getAttribute('d')).not.toBe(initialPath))
  const zoomedPath = overlay.getAttribute('d')
  pin.focus()
  await userEvent.keyboard('{Enter}')
  await waitFor(() => expect(page.getByTestId('route-map-stop-select-0').getAttribute('aria-pressed')).toBe('true'))
  expect(document.activeElement).toBe(pin)
  expect(overlay.getAttribute('d')).toBe(zoomedPath)
  await userEvent.click(page.getByTestId('route-map-stop-select-1'))
  expect(page.getByRole('button', { name: '2. 연못' }).getAttribute('aria-pressed')).toBe('true')
  await userEvent.click(page.getByRole('button', { name: '경로 전체 보기' }))
  await waitFor(() => expect(overlay.getAttribute('d')).toBe(initialPath))
})

test('failed tiles leave the stop coordinates usable and a retry recovers with the same source', async () => {
  const url = 'data:image/png;base64,AA=='
  const setSource = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')!.set!
  let offline = true
  vi.spyOn(HTMLImageElement.prototype, 'src', 'set').mockImplementation(function (this: HTMLImageElement, value: string) {
    setSource.call(this, value === url && !offline ? tile : value)
  })
  root.render(<RouteMap label="경로" stops={stops} tiles={{ url, attribution: 'Local test tiles' }} />)
  const page = within(host)
  await page.findByText('지도를 불러오지 못했어요')
  await userEvent.click(page.getByRole('button', { name: /연못.*35.7100/ }))
  offline = false
  await userEvent.click(page.getByRole('button', { name: '다시 시도' }))
  await waitFor(() => expect(host.querySelector('.leaflet-tile-loaded')).toBeTruthy())
  expect(page.queryByRole('alert')).toBeNull()
  await waitFor(() => expect(page.getByRole('button', { name: '2. 연못' }).getAttribute('aria-pressed')).toBe('true'))
})

test('removing stops clears the map, including when only invalid coordinates remain', async () => {
  const page = within(host)
  root.render(<RouteMap label="경로" stops={stops} tiles={tiles} />)
  await page.findByRole('button', { name: '2. 연못' })
  root.render(<RouteMap label="경로" stops={[stops[0]]} tiles={tiles} />)
  await waitFor(() => expect(page.queryByRole('button', { name: '2. 연못' })).toBeNull())
  expect(host.querySelector('.leaflet-overlay-pane path')).toBeNull()
  root.render(<RouteMap label="경로" stops={[{ ...stops[0], latitude: NaN }]} tiles={tiles} />)
  await page.findByText('표시할 위치가 없어요.')
  expect(host.querySelector('.leaflet-container')).toBeNull()
})
