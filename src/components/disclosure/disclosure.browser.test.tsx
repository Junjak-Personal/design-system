import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { userEvent, within } from 'storybook/test'
import preview from '../../../.storybook/preview'
import * as accordion from './accordion.stories'
import * as progress from './progress-bar.stories'

const annotations = setProjectAnnotations([preview])
const { Multiple, Single } = composeStories(accordion)
const { Review, Indeterminate } = composeStories(progress)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test.each([[Multiple, true], [Single, false]] as const)('accordion mode governs which items stay open', async (story, firstStaysOpen) => {
  await story.run()
  const canvas = within(document.body)
  const first = canvas.getByTestId('accordion-item-toggle-0')
  const second = canvas.getByTestId('accordion-item-toggle-1')
  await userEvent.click(first)
  expect(first.closest('details')?.open).toBe(true)
  await userEvent.click(second)
  expect(second.closest('details')?.open).toBe(true)
  expect(first.closest('details')?.open).toBe(firstStaysOpen)
})

test('review completion and restart update native and visible progress', async () => {
  await Review.run()
  const canvas = within(document.body)
  const bar = canvas.getByRole('progressbar', { name: '단어 복습' })
  const advance = canvas.getByTestId('review-word-complete')
  expect(bar.matches(':indeterminate')).toBe(false)
  for (let i = 0; i < 4; i++) await userEvent.click(advance)
  expect(bar.getAttribute('value')).toBe('4')
  expect(canvas.getByText('100%')).toBeTruthy()
  expect(canvas.getByRole('status').textContent).toBe('복습을 마쳤습니다.')
  await userEvent.click(canvas.getByTestId('review-progress-reset'))
  expect(bar.getAttribute('value')).toBe('0')
})

test('unknown progress has a label and no numerical value', async () => {
  await Indeterminate.run()
  const bar = within(document.body).getByRole('progressbar', { name: '단어장을 동기화하는 중' })
  expect(bar.matches(':indeterminate')).toBe(true)
  expect(bar.hasAttribute('value')).toBe(false)
})
