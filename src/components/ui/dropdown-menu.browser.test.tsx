import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { userEvent, waitFor, within } from 'storybook/test'
import preview from '../../../.storybook/preview'
import * as stories from './dropdown-menu.stories'

const annotations = setProjectAnnotations([preview])
const { Default, WithDisabledAction } = composeStories(stories)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('arrow entry and roving focus skip disabled actions, wrap and support typeahead', async () => {
  await WithDisabledAction.run()
  const canvas = within(document.body)
  const trigger = canvas.getByTestId('dropdown-menu-open')
  trigger.focus()
  await userEvent.keyboard('{ArrowUp}')
  const menu = await canvas.findByRole('menu')
  const [first, disabled, last] = within(menu).getAllByRole('menuitem')
  await waitFor(() => expect(document.activeElement).toBe(last))
  expect(disabled.hasAttribute('disabled')).toBe(true)
  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(first)
  await userEvent.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(last)
  await userEvent.keyboard('{Home}')
  expect(document.activeElement).toBe(first)
  await userEvent.keyboard('{End}')
  expect(document.activeElement).toBe(last)
  await userEvent.keyboard('고')
  expect(document.activeElement).toBe(first)
  await userEvent.keyboard('{Escape}')
  expect(canvas.queryByRole('menu')).toBeNull()
  expect(document.activeElement).toBe(trigger)
  await userEvent.keyboard('{ArrowDown}')
  await waitFor(() => expect(document.activeElement).toBe(first))
  await userEvent.keyboard('{End}{Enter}')
  expect(canvas.getByRole('status').textContent).toContain('사본 수 1')
  expect(canvas.queryByRole('menu')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

test('Tab leaves the open menu in document order and preserves the next control’s focus', async () => {
  await Default.run()
  const canvas = within(document.body)
  const trigger = canvas.getByTestId('dropdown-menu-open')
  const next = document.createElement('button')
  next.textContent = 'After menu'
  document.body.append(next)
  await userEvent.click(trigger)
  await waitFor(() => expect(document.activeElement).toBe(canvas.getAllByRole('menuitem')[0]))
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(next)
  expect(canvas.queryByRole('menu')).toBeNull()
})

test('the popup stays inside the viewport when invoked from its lower right corner', async () => {
  await Default.run()
  const canvas = within(document.body)
  const trigger = canvas.getByTestId('dropdown-menu-open')
  Object.assign(trigger.style, { position: 'fixed', right: '0', bottom: '0' })
  await userEvent.click(trigger)
  const menu = await canvas.findByRole('menu')
  await waitFor(() => {
    const popup = menu.getBoundingClientRect()
    const anchor = trigger.getBoundingClientRect()
    expect(popup.bottom).toBeLessThanOrEqual(anchor.top)
    expect(popup.right).toBeLessThanOrEqual(document.documentElement.clientWidth)
    expect(popup.left).toBeGreaterThanOrEqual(0)
  })
})
