import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test'
import { fireEvent, userEvent, waitFor, within } from 'storybook/test'
import { DesignTheme } from '../design-theme'
import { Button } from './button'
import { Tooltip } from './tooltip'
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

// In a background browser preview, Chromium updates activeElement without
// dispatching focusin to the document. Foreground runs use native focus events.
function deliverBackgroundFocus(element: HTMLElement) {
  if (!document.hasFocus()) fireEvent.focusIn(element)
}

test('keyboard focus describes the original button and Escape dismisses without moving focus', async () => {
  const onClick = vi.fn()
  root.render(
    <>
      <span id="word-context">Word 2 of 5</span>
      <Tooltip content="Go to the next word">
        <Button aria-label="Next" aria-describedby="word-context" onClick={onClick}>→</Button>
      </Tooltip>
      <Button>Done</Button>
    </>,
  )

  const page = within(document.body)
  const trigger = await page.findByRole('button', { name: 'Next' })
  expect(page.getAllByRole('button')).toHaveLength(2)
  await userEvent.tab()
  expect(document.activeElement).toBe(trigger)
  deliverBackgroundFocus(trigger)
  const tip = await page.findByRole('tooltip')
  expect(trigger.getAttribute('aria-describedby')?.split(' ')).toEqual(expect.arrayContaining(['word-context', tip.id]))
  expect(tip.textContent).toBe('Go to the next word')
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(page.queryByRole('tooltip')).toBeNull())
  expect(document.activeElement).toBe(trigger)
  expect(trigger.getAttribute('aria-describedby')).toBe('word-context')
  await userEvent.keyboard('{Enter}')
  expect(onClick).toHaveBeenCalledTimes(1)
  await userEvent.tab()
  expect(document.activeElement).toBe(page.getByRole('button', { name: 'Done' }))
})

test('pointer can enter the tooltip, then leave it; touch activates the button on the first tap', async () => {
  const onClick = vi.fn()
  root.render(
    <div className="p-16">
      <Tooltip content="Show reading" delayDuration={0}>
        <Button aria-label="Reading" onClick={onClick}>字</Button>
      </Tooltip>
    </div>,
  )

  const page = within(document.body)
  const trigger = await page.findByRole('button', { name: 'Reading' })
  const pointer = userEvent.setup()
  await pointer.hover(trigger)
  const tip = await page.findByRole('tooltip')
  const tipRect = tip.getBoundingClientRect()
  await pointer.pointer({ target: tip, coords: { x: tipRect.x + tipRect.width / 2, y: tipRect.y + tipRect.height / 2 } })
  expect(page.getByRole('tooltip')).toBe(tip)
  await pointer.pointer({ target: document.body, coords: { x: 0, y: 0 } })
  await pointer.pointer({ target: document.body, coords: { x: 1, y: 1 } })
  await waitFor(() => expect(page.queryByRole('tooltip')).toBeNull())
  await pointer.pointer({ keys: '[TouchA]', target: trigger })
  expect(onClick).toHaveBeenCalledTimes(1)
  expect(page.queryByRole('tooltip')).toBeNull()
})

test('a native dialog keeps its tooltip in the top layer with the nearest theme', async () => {
  root.render(
    <DesignTheme appearance="light">
      <dialog>
        <DesignTheme appearance="dark">
          <span id="reading-context">Japanese vocabulary</span>
          <Tooltip content="Show the reading" side="bottom">
            <Button aria-label="Show the reading" aria-describedby="reading-context">字</Button>
          </Tooltip>
        </DesignTheme>
        <Tooltip content="Close this dialog"><Button>Close</Button></Tooltip>
      </dialog>
    </DesignTheme>,
  )

  const dialog = await waitFor(() => {
    const node = host.querySelector('dialog')
    if (!node) throw new Error('Waiting for the dialog')
    return node
  })
  dialog.showModal()
  const page = within(dialog)
  const trigger = page.getByRole('button', { name: 'Show the reading' })
  trigger.focus()
  expect(document.activeElement).toBe(trigger)
  deliverBackgroundFocus(trigger)
  const tip = await page.findByRole('tooltip')
  expect(trigger.getAttribute('aria-describedby')).toBe('reading-context')
  expect(tip.closest('.ds-theme')).toBe(trigger.closest('.ds-theme'))
  expect(getComputedStyle(tip).backgroundColor).toBe('rgb(245, 245, 245)')
  await userEvent.tab()
  const closeButton = page.getByRole('button', { name: 'Close' })
  expect(document.activeElement).toBe(closeButton)
  deliverBackgroundFocus(closeButton)
  const closeTip = await page.findByRole('tooltip', { name: 'Close this dialog' })
  expect(closeTip.closest('dialog')).toBe(dialog)
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(page.queryByRole('tooltip')).toBeNull())
  expect(dialog.open).toBe(true)
  dialog.close()
})

test('a preferred top placement flips below a trigger at the viewport edge', async () => {
  root.render(
    <Tooltip content="Previous card" side="top" delayDuration={0}>
      <Button className="fixed start-0 top-0" aria-label="Previous">←</Button>
    </Tooltip>,
  )

  const page = within(document.body)
  const trigger = await page.findByRole('button', { name: 'Previous' })
  await userEvent.hover(trigger)
  const tip = await page.findByRole('tooltip')
  await waitFor(() => expect(tip.dataset.side).toBe('bottom'))
  const bounds = tip.getBoundingClientRect()
  expect(bounds.left).toBeGreaterThanOrEqual(0)
  expect(bounds.top).toBeGreaterThanOrEqual(trigger.getBoundingClientRect().bottom)
})
