import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { userEvent, waitFor, within } from 'storybook/test'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { Tabs, type TabItem } from './tabs'
import preview from '../../../.storybook/preview'
import * as breadcrumbStories from './breadcrumbs.stories'
import * as tabsStories from './tabs.stories'

const annotations = setProjectAnnotations([preview])
const breadcrumbs = composeStories(breadcrumbStories)
const tabs = composeStories(tabsStories)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('arrow keys skip a disabled tab, wrap, and expose only the selected panel', async () => {
  await tabs.DisabledTab.run()
  const canvas = within(document.body)
  const [first, disabled, last] = canvas.getAllByRole('tab')
  expect(disabled.hasAttribute('disabled')).toBe(true)
  first.focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(last)
  const panel = canvas.getByRole('tabpanel')
  expect(last.getAttribute('aria-controls')).toBe(panel.id)
  expect(panel.getAttribute('aria-labelledby')).toBe(last.id)
  expect(first.tabIndex).toBe(-1)
  expect(last.tabIndex).toBe(0)
  expect(last.getAttribute('aria-selected')).toBe('true')
  await userEvent.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(first)
  await userEvent.keyboard('{ArrowLeft}')
  expect(document.activeElement).toBe(last)
  await userEvent.keyboard('{Home}')
  expect(document.activeElement).toBe(first)
  await userEvent.keyboard('{End}{Tab}')
  expect(document.activeElement).toBe(panel)
  await userEvent.click(first)
  expect(canvas.getByRole('tabpanel').id).toBe(first.getAttribute('aria-controls'))
})

test('a breadcrumb leads to its ancestor and the child link returns to the word', async () => {
  const url = window.location.href
  try {
    window.history.replaceState(window.history.state, '', '#jds-word')
    await breadcrumbs.Default.run()
    const canvas = within(document.body)
    const path = within(canvas.getByRole('navigation'))
    await userEvent.click(path.getByRole('link', { name: '자연' }))
    await waitFor(() => expect(canvas.getByRole('heading').textContent).toBe('자연'))
    expect(path.queryByRole('link', { name: '자연' })).toBeNull()
    expect(path.getByText('자연').getAttribute('aria-current')).toBe('page')
    await userEvent.click(canvas.getByTestId('breadcrumbs-child-open'))
    await waitFor(() => expect(path.getByText('木漏れ日').getAttribute('aria-current')).toBe('page'))
  } finally {
    window.history.replaceState(window.history.state, '', url)
  }
})

test('removing or disabling the selected tab keeps a reachable panel while enabled tabs remain', () => {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const canvas = within(host)
  const first = { value: 'one', label: 'One', panel: 'Page one' }
  const second = { value: 'two', label: 'Two', panel: 'Page two' }
  function render(items: TabItem[]) {
    flushSync(() => root.render(<Tabs label="Sections" value="two" items={items} onValueChange={() => {}} />))
  }
  try {
    render([first, second])
    expect(canvas.getByRole('tabpanel').textContent).toBe('Page two')
    render([first, { ...second, disabled: true }])
    expect(canvas.getByRole('tab', { name: 'One' }).tabIndex).toBe(0)
    expect(canvas.getByRole('tabpanel').textContent).toBe('Page one')
    render([first])
    expect(canvas.getByRole('tab').getAttribute('aria-selected')).toBe('true')
    render([])
    expect(canvas.queryByRole('tablist')).toBeNull()
  } finally {
    root.unmount()
  }
})
