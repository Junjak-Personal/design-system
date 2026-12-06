import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vite-plus/test'
import { within } from 'storybook/test'
import { CountBadge } from './badge'
import { StatusDot } from './status-dot'

let host: HTMLDivElement
let root: ReturnType<typeof createRoot>
beforeEach(() => {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})
afterEach(() => { root.unmount(); host.remove() })

test('overflow keeps the exact count in the accessible name', async () => {
  root.render(<button>Inbox <CountBadge count={124} /></button>)
  const button = await within(host).findByRole('button', { name: 'Inbox 124' })
  expect(within(button).getByText('99+').getAttribute('aria-hidden')).toBe('true')
})

test('zero can be omitted or shown and 99 is rendered without abbreviation', async () => {
  root.render(<><CountBadge count={0} /><CountBadge count={-1} /><CountBadge count={0} showZero />
    <CountBadge count={99} /><StatusDot tone="danger" label="Sync failed" /></>)
  const page = within(host)
  await page.findByText('Sync failed')
  expect(page.getAllByText('0')).toHaveLength(1)
  expect(page.getByText('99').getAttribute('data-slot')).toBe('badge')
  expect(page.queryByText('-1')).toBeNull()
  expect(page.getByText('Sync failed').firstElementChild?.getAttribute('aria-hidden')).toBe('true')
})
