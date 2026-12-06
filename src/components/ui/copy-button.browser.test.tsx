import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test'
import { userEvent, waitFor, within } from 'storybook/test'
import { CopyButton } from './copy-button'

let host: HTMLDivElement
let root: ReturnType<typeof createRoot>
beforeEach(() => {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})
afterEach(() => { root.unmount(); host.remove(); vi.restoreAllMocks() })

test('standalone denial provides a focused selectable field with the original text', async () => {
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('Denied', 'NotAllowedError'))
  root.render(<CopyButton text={'one\ntwo'} />)
  const page = within(host)
  await userEvent.click(await page.findByRole('button'))
  const field = await page.findByTestId<HTMLTextAreaElement>('copy-text-select')
  expect(document.activeElement).toBe(field)
  expect(field.value.slice(field.selectionStart, field.selectionEnd)).toBe('one\ntwo')
})

test('late clipboard success cannot confirm text that changed during the request', async () => {
  let finish = () => {}
  const pending = new Promise<void>(resolve => { finish = resolve })
  vi.spyOn(navigator.clipboard, 'writeText').mockReturnValue(pending)
  root.render(<CopyButton text="First" />)
  const page = within(host)
  await userEvent.click(await page.findByRole('button'))
  expect(page.getByRole('status').textContent).toBe('')
  root.render(<CopyButton text="Second" label="Copy second" />)
  await page.findByRole('button', { name: 'Copy second' })
  finish()
  await pending
  await waitFor(() => expect(page.getByRole('status').textContent).toBe(''))
})
