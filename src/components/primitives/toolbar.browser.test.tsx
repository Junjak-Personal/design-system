import { createRoot } from 'react-dom/client'
import { expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { within } from 'storybook/test'
import { Button } from '../ui/button'
import { Toolbar } from './toolbar'

test('the editing toolbar is one tab stop and arrows move between available actions across groups', async () => {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  try {
    root.render(<>
      <Button>Before</Button>
      <Toolbar label="Formatting">
        <div role="group" aria-label="List">
          <Button disabled>Outdent</Button>
          <Button>Indent</Button>
        </div>
        <div role="group" aria-label="History"><Button>Undo</Button></div>
      </Toolbar>
      <Button>After</Button>
    </>)
    const page = within(host)
    const before = await page.findByRole('button', { name: 'Before' })
    const indent = page.getByRole('button', { name: 'Indent' })
    const undo = page.getByRole('button', { name: 'Undo' })
    before.focus()
    await userEvent.keyboard('{Tab}')
    expect(document.activeElement).toBe(indent)
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(undo)
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(indent)
    await userEvent.keyboard('{End}')
    expect(document.activeElement).toBe(undo)
    await userEvent.keyboard('{Tab}')
    expect(document.activeElement).toBe(page.getByRole('button', { name: 'After' }))
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    expect(document.activeElement).toBe(undo)
    page.getByRole('toolbar').dir = 'rtl'
    await userEvent.keyboard('{Home}{ArrowLeft}')
    expect(document.activeElement).toBe(undo)
  } finally { root.unmount(); host.remove() }
})
