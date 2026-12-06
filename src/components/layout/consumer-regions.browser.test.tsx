import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test'
import { userEvent, waitFor, within } from 'storybook/test'
import { BusyRegion } from './busy-region'
import { MapFrame } from '../maps/map-frame'

let host: HTMLDivElement
let root: ReturnType<typeof createRoot>

beforeEach(() => {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})
afterEach(() => { root.unmount(); host.remove() })

test('the loading overlay holds the old height and only makes the blocking region inert', async () => {
  const page = within(host)
  function render(busy: boolean, mode: 'blocking' | 'indicator') {
    root.render(<BusyRegion label="Saving" busy={busy} mode={mode}>
      {!busy && <div style={{ height: 160 }} />}
      <button>Edit</button>
    </BusyRegion>)
  }
  render(false, 'indicator')
  const button = await page.findByRole('button', { name:'Edit' })
  const region = host.firstElementChild!
  const idleHeight = region.getBoundingClientRect().height
  render(true, 'blocking')
  await page.findByText('Saving', { selector: '[role=status]' })
  expect(button.closest('[inert]')).toBeTruthy()
  expect(region.getBoundingClientRect().height).toBe(idleHeight)
  render(true, 'indicator')
  await waitFor(() => expect(button.closest('[inert]')).toBeNull())
})

test('map failure keeps the host mounted, shows valid coordinates and lets the app retry', async () => {
  const page = within(host)
  const retry = vi.fn()
  const stops = [{ id:'a', label:'Stop A', latitude:35, longitude:135 }, { id:'b', label:'Bad', latitude:190, longitude:135 }]
  function render(status: 'loading' | 'ready' | 'failed') {
    root.render(<MapFrame label="Trip" status={status} stops={stops} onRetry={retry}><span>Legend</span></MapFrame>)
  }
  render('loading')
  await page.findByRole('status')
  const canvas = page.getByRole('region', {name:'Trip'}).firstElementChild
  render('failed')
  await page.findByRole('alert')
  expect(page.getAllByRole('listitem')).toHaveLength(1)
  expect(page.getByRole('listitem')).toHaveTextContent('Stop A 35, 135')
  await userEvent.click(page.getByTestId('map-frame-load-retry'))
  expect(retry).toHaveBeenCalledOnce()
  render('ready')
  await page.findByText('Legend')
  expect(page.getByRole('region', {name:'Trip'}).firstElementChild).toBe(canvas)
  expect(canvas).not.toHaveAttribute('inert')
})
