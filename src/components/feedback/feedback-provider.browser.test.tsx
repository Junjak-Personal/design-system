import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vite-plus/test'
import { userEvent, waitFor, within } from 'storybook/test'
import { useLayoutEffect } from 'react'
import { FeedbackProvider, useMessage, useNotification } from './feedback-provider'

let host: HTMLDivElement
let root: ReturnType<typeof createRoot>
let message: ReturnType<typeof useMessage>
let notification: ReturnType<typeof useNotification>
function Consumer() {
  const m = useMessage()
  const n = useNotification()
  useLayoutEffect(() => { message = m; notification = n }, [m, n])
  return <button onClick={() => notification.create({ title: 'Invitation', action: { label: 'Accept', onClick: () => m.success('Accepted') } })}>Invite</button>
}
beforeEach(async () => {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  root.render(<FeedbackProvider><Consumer /></FeedbackProvider>)
  await within(host).findByRole('button', { name: 'Invite' })
})
afterEach(() => { root.unmount(); host.remove() })

test('updates one loading message in place and clears each channel independently', async () => {
  const page = within(host)
  const first = message.loading('Syncing')
  message.warning('Offline', { durationMs: 0 })
  const notice = notification.warning({ title: 'Reminder' })
  const node = (await page.findByText('Syncing')).closest('[data-feedback-type]')
  first.update('Done', { type: 'success', durationMs: 0 })
  expect((await page.findByText('Done')).closest('[data-feedback-type]')).toBe(node)
  expect(node?.getAttribute('data-feedback-type')).toBe('success')
  expect(page.getByText('Offline')).toBeTruthy()
  message.destroyAll()
  await waitFor(() => expect(page.queryByText('Done')).toBeNull())
  expect(page.queryByText('Offline')).toBeNull()
  expect(page.getByText('Reminder').closest('[data-feedback-type]')?.getAttribute('data-feedback-type')).toBe('warning')
  first.update('Stale')
  notice.destroy()
  await waitFor(() => expect(page.queryByText('Reminder')).toBeNull())
  expect(page.queryByText('Stale')).toBeNull()
})

test('a timed message expires while a notification action is available and restores focus on use', async () => {
  const page = within(host)
  const invite = page.getByRole('button', { name: 'Invite' })
  await userEvent.click(invite)
  expect(document.activeElement).toBe(invite)
  message.info('Transient', { durationMs: 150 })
  await page.findByText('Transient')
  await waitFor(() => expect(page.queryByText('Transient')).toBeNull())
  await userEvent.click(page.getByRole('button', { name: 'Accept' }))
  await page.findByText('Accepted')
  expect(page.queryByText('Invitation')).toBeNull()
  expect(document.activeElement).toBe(invite)
})

test('notifications remain operable in an open native modal and return to the app on close', async () => {
  const modal = document.createElement('dialog')
  host.append(modal)
  try {
    modal.showModal()
    notification.create({ title: 'In modal' })
    await within(modal).findByRole('button', { name: /In modal/ })
    modal.close()
    await waitFor(() => expect(within(modal).queryByText('In modal')).toBeNull())
    await userEvent.click(await within(host).findByRole('button', { name: /In modal/ }))
    await waitFor(() => expect(within(host).queryByText('In modal')).toBeNull())
  } finally { modal.remove() }
})
