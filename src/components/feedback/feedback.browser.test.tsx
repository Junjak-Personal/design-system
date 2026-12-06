import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, expect, test, vi } from 'vite-plus/test'
import { within, userEvent, waitFor } from 'storybook/test'
import { LocaleContext } from '../../locale'
import { InlineNotice } from './inline-notice'
import { Snackbar } from './snackbar'
import { Undo } from './snackbar.stories'
import { composeStories } from '@storybook/react-vite'
import * as inboxStories from './notification-inbox.stories'

const { FromBell, Retry } = composeStories(inboxStories)

let host: HTMLDivElement
let root: ReturnType<typeof createRoot>
beforeEach(() => {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})
afterEach(() => { root.unmount(); host.remove() })

test('undo restores the favorite and keyboard focus, dismiss preserves the removal', async () => {
  root.render(<LocaleContext.Provider value="en">{Undo.render()}</LocaleContext.Provider>)
  const page = within(host)
  const trigger = await page.findByRole('button', { name: 'Remove from favorites' })
  const live = page.getByRole('status')
  await userEvent.click(trigger)
  expect(document.activeElement).toBe(trigger)
  expect(live.textContent).toBe('Removed from favorites.')
  await userEvent.tab()
  expect(document.activeElement).toBe(page.getByRole('button', { name: 'Undo' }))
  await userEvent.keyboard('{Enter}')
  expect(document.activeElement).toBe(trigger)
  expect(trigger.textContent).toBe('Remove from favorites')
  expect(live.textContent).toBe('')
  await userEvent.click(trigger)
  await userEvent.tab()
  await userEvent.keyboard('{Escape}')
  expect(document.activeElement).toBe(trigger)
  expect(trigger.textContent).toBe('Add to favorites')
  expect(page.queryByRole('button', { name: 'Undo' })).toBeNull()
  await userEvent.click(trigger)
  expect(trigger.textContent).toBe('Remove from favorites')
})

test('important inline errors announce their text and offer recovery separately', async () => {
  const retry = vi.fn()
  const page = within(host)
  root.render(<InlineNotice tone="error" title="Sync failed" description="Changes are saved locally." action={{ label: 'Try again', onClick: retry }} />)
  const alert = await page.findByRole('alert')
  expect(alert.textContent).toContain('Changes are saved locally.')
  expect(within(alert).queryByRole('button')).toBeNull()
  await userEvent.click(page.getByRole('button', { name: 'Try again' }))
  expect(retry).toHaveBeenCalledOnce()
  root.render(<InlineNotice tone="success" title="Synced" />)
  expect((await page.findByRole('status')).textContent).toBe('Synced')
})

test('a manual dismissal cancels the pending timeout when the host clears the message', async () => {
  const onDismiss = vi.fn(() => root.render(<Snackbar message={null} dismissLabel="Dismiss" onDismiss={onDismiss} />))
  root.render(<Snackbar message="Copied" dismissLabel="Dismiss" onDismiss={onDismiss} durationMs={300} />)
  const page = within(host)
  await userEvent.click(await page.findByRole('button', { name: 'Dismiss' }))
  await waitFor(() => expect(page.getByRole('status').textContent).toBe(''))
  await new Promise(resolve => setTimeout(resolve, 350))
  expect(onDismiss).toHaveBeenCalledOnce()
})

test('read changes stay in the inbox when the dialog closes and update the bell count', async () => {
  root.render(<FromBell />)
  const page = within(host)
  const bell = await page.findByTestId('inbox-panel-open')
  await userEvent.click(bell)
  const inbox = within(page.getByRole('dialog'))
  const row = inbox.getByTestId('inbox-read-toggle-0')
  expect(inbox.getAllByRole('listitem')).toHaveLength(3)
  await userEvent.click(row)
  expect(document.activeElement).toBe(row)
  expect(bell.textContent).toContain('1')
  await userEvent.click(inbox.getByTestId('inbox-notifications-read-all'))
  expect(inbox.getByTestId('inbox-notifications-read-all').getAttribute('aria-disabled')).toBe('true')
  expect(bell.querySelector('[data-slot=badge]')).toBeNull()
  await userEvent.click(inbox.getByTestId('dialog-panel-close'))
  await waitFor(() => expect(document.activeElement).toBe(bell))
  await userEvent.click(bell)
  await userEvent.click(inbox.getByTestId('inbox-read-toggle-2'))
  expect(bell.textContent).toContain('1')
  expect(inbox.getByTestId('inbox-notifications-read-all').getAttribute('aria-disabled')).toBe('false')
})

test('the notification inbox recovers from a load error and renders the list', async () => {
  root.render(<Retry />)
  const page = within(host)
  await page.findByRole('alert')
  await userEvent.click(page.getByTestId('feedback-error-retry'))
  await waitFor(() => expect(page.queryByRole('alert')).toBeNull())
  expect(page.getAllByRole('listitem')).toHaveLength(3)
})
