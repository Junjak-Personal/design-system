import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { fireEvent, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../../.storybook/preview'
import * as stories from './patterns.stories'

const annotations = setProjectAnnotations([preview])
const { SharedElement, ReviewSummary, AnswerFeedback } = composeStories(stories)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('word navigation preserves the shared glyph and returns focus to the selected word', async () => {
  await SharedElement.run()
  const page = within(document.body)
  const button = page.getByTestId('motion-word-open-1')
  const glyph = within(button).getByText('花')
  const name = getComputedStyle(glyph).viewTransitionName
  expect(name).not.toBe('none')
  await userEvent.click(button)
  const heading = await page.findByRole('heading', { name: '花' })
  expect(getComputedStyle(heading).viewTransitionName).toBe(name)
  await waitFor(() => expect(document.activeElement).toBe(heading))
  await userEvent.click(page.getByTestId('motion-word-back'))
  await waitFor(() => expect(document.activeElement).toBe(page.getByTestId('motion-word-open-1')))
})

test('review totals expose the final value throughout replay and finish at that number', async () => {
  await ReviewSummary.run()
  const page = within(document.body)
  await userEvent.click(page.getByTestId('motion-results-replay'))
  const mark = document.querySelector('dd mark')
  expect(mark?.querySelector('.sr-only')?.textContent).toBe('128')
  await waitFor(() => expect(mark?.querySelector('[aria-hidden]')?.textContent).toBe('128'))
})

test('an invalid answer stays editable and opening the hint and correcting it clears the error', async () => {
  await AnswerFeedback.run()
  const page = within(document.body)
  const input = page.getByTestId('form-reading-input')
  await userEvent.click(page.getByTestId('motion-answer-check'))
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(page.getByRole('alert').id).toBe(input.getAttribute('aria-describedby'))
  expect(document.activeElement).toBe(input)
  const hint = page.getByTestId('accordion-item-toggle-0')
  await userEvent.click(hint)
  expect(hint.closest('details')?.open).toBe(true)
  await fireEvent.input(input, { target: { value: 'はな' } })
  await userEvent.click(page.getByTestId('motion-answer-check'))
  expect(page.queryByRole('alert')).toBeNull()
  expect(page.getByRole('status').textContent).toContain('はな')
})
