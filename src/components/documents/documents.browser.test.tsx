import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { fireEvent, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../../.storybook/preview'
import * as notebook from './personal-memo.stories'

const annotations = setProjectAnnotations([preview])
const { Default, RetrySave } = composeStories(notebook)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('a nested outline entry reveals its folded parent and moves focus to the heading', async () => {
  await Default.run()
  const canvas = within(document.body)
  const trigger = canvas.getByTestId('document-outline-open')
  const folded = canvas.getByTestId('memo-heading-read-1')
  await userEvent.click(trigger)
  await userEvent.click(canvas.getByTestId('document-outline-fold-0'))
  expect(folded.getClientRects()).toHaveLength(0)
  const jump = canvas.getByTestId('document-outline-jump-1')
  jump.focus()
  await userEvent.keyboard('{Enter}')
  expect(folded.getClientRects().length).toBeGreaterThan(0)
  expect(document.activeElement).toBe(folded)
  expect(canvas.getByTestId('memo-document-scroll').scrollTop).toBeGreaterThan(0)
  await userEvent.click(trigger)
  expect(jump.getAttribute('aria-current')).toBe('location')
  await userEvent.click(trigger)
  expect(canvas.getByTestId('document-outline-panel').matches(':popover-open')).toBe(false)
})

test('retry and edits each traverse the document save states in the same toolbar slot', async () => {
  await RetrySave.run()
  const canvas = within(document.body)
  const status = canvas.getByTestId('document-save-status')
  const initialWidth = status.getBoundingClientRect().width
  await userEvent.click(canvas.getByTestId('document-save-retry'))
  expect(status.dataset.state).toBe('saving')
  await waitFor(() => expect(status.dataset.state).toBe('saved'))
  await fireEvent.input(canvas.getByTestId('memo-note-edit'), { target: { value: '다음에 가져갈 책' } })
  expect(status.dataset.state).toBe('dirty')
  await waitFor(() => expect(status.dataset.state).toBe('saving'), { timeout: 2000 })
  await waitFor(() => expect(status.dataset.state).toBe('saved'))
  expect(status.getBoundingClientRect().width).toBe(initialWidth)
})
