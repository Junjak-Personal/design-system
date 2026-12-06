import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { fireEvent, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview'
import * as notebook from './SharedNotebook.stories'
import * as passwords from '../components/forms/password-field.stories'
import * as files from '../components/forms/file-field.stories'
import * as loading from '../components/ui/loading-button.stories'

const annotations = setProjectAnnotations([preview])
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('tag edits are committed on save and discarded on cancel', async () => {
  await composeStories(notebook).Default.run()
  const page = within(document.body)
  const edit = page.getByTestId('notebook-tags-edit')
  await userEvent.click(edit)
  await userEvent.click(page.getByTestId('tags-item-remove-0'))
  await userEvent.click(page.getByTestId('notebook-tags-cancel'))
  expect(page.getByText('자연')).toBeDefined()
  await userEvent.click(edit)
  await userEvent.click(page.getByTestId('tags-item-remove-0'))
  await userEvent.click(page.getByTestId('notebook-tags-save'))
  expect(page.queryByText('자연')).toBeNull()
  expect(document.activeElement).toBe(edit)
})

test('revealing a password retains its value and returns to masked input', async () => {
  await composeStories(passwords).Default.run()
  const page = within(document.body)
  const input = page.getByTestId<HTMLInputElement>('form-password-input')
  const reveal = page.getByTestId('form-password-reveal')
  await fireEvent.input(input, { target: { value: 'demo-only' } })
  await userEvent.click(reveal)
  expect([input.type, input.value, reveal.getAttribute('aria-pressed')]).toEqual(['text', 'demo-only', 'true'])
  await userEvent.click(reveal)
  expect(input.type).toBe('password')
})

test('file size feedback clears with the native selection', async () => {
  await composeStories(files).Vocabulary.run()
  const page = within(document.body)
  const input = page.getByTestId<HTMLInputElement>('form-vocabulary-select')
  const transfer = new DataTransfer()
  transfer.items.add(new File([new Uint8Array(1_000_001)], 'large.csv', { type: 'text/csv' }))
  input.files = transfer.files
  await fireEvent.change(input)
  expect(input.getAttribute('aria-invalid')).toBe('true')
  await userEvent.click(page.getByTestId('file-selection-clear'))
  expect(input.files?.length).toBe(0)
  expect(input.hasAttribute('aria-invalid')).toBe(false)
})

test('the save action keeps keyboard focus during loading and announces completion', async () => {
  await composeStories(loading).Save.run()
  const page = within(document.body)
  const button = page.getByTestId('loading-button-submit')
  await userEvent.click(button)
  expect(button.getAttribute('aria-busy')).toBe('true')
  expect(document.activeElement).toBe(button)
  await userEvent.keyboard('{Enter}')
  await page.findByText('단어장을 저장했습니다.', {}, { timeout: 3000 })
  expect(button.hasAttribute('aria-busy')).toBe(false)
})
