import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vite-plus/test'
import { userEvent, waitFor, within } from 'storybook/test'
import { Checkbox, FormField, Popover, Separator } from './index'
import '../../styles/theme.css'

let host: HTMLDivElement
let root: ReturnType<typeof createRoot>

beforeEach(() => {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})
afterEach(() => {
  root.unmount()
  host.remove()
})

test('composed find panel labels its inputs, submits the checkbox, and returns keyboard focus', async () => {
  function FindPanel() {
    const [open, setOpen] = useState(false)
    return <form>
      <Popover label="Find settings" trigger={<button>Find</button>} open={open} onOpenChange={setOpen}>
        <FormField label="Query" description="Search this document">{control => <input {...control} />}</FormField>
        <Separator orientation="vertical" />
        <Checkbox name="matchCase" label="Match case" hideLabel />
      </Popover>
    </form>
  }
  root.render(<FindPanel />)
  const page = within(host)
  const trigger = await page.findByRole('button', { name: 'Find' })
  await userEvent.click(trigger)
  const panel = within(await page.findByRole('dialog', { name: 'Find settings' }))
  const query = panel.getByRole('textbox', { name: 'Query', description: 'Search this document' })
  expect(document.activeElement).toBe(query)
  expect(panel.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical')
  await userEvent.click(panel.getByRole('checkbox', { name: 'Match case' }))
  expect(new FormData(host.querySelector('form')!).get('matchCase')).toBe('on')
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'))
  expect(page.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

test('virtual reference popovers preserve the editor caret until dismissed by the application', async () => {
  const reference = { getBoundingClientRect: () => new DOMRect(40, 60, 1, 12) }
  const page = within(host)
  function Editor({ open }: { open: boolean }) {
    return <>
      <textarea aria-label="Document" />
      <Popover label="Links" open={open} manageFocus={false} reference={reference}>
        <button type="button">Existing memo</button>
      </Popover>
    </>
  }
  root.render(<Editor open={false} />)
  const editor = await page.findByRole('textbox')
  editor.focus()
  root.render(<Editor open />)
  const panel = await page.findByRole('dialog', { name: 'Links' })
  expect(panel.getBoundingClientRect().top).toBe(76)
  expect(document.activeElement).toBe(editor)
  root.render(<Editor open={false} />)
  await waitFor(() => expect(page.queryByRole('dialog')).toBeNull())
  expect(document.activeElement).toBe(editor)
})
