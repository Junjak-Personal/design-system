import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { fireEvent, userEvent, within } from 'storybook/test'
import preview from '../../../.storybook/preview'
import * as inputStories from './tag-input.stories'

const annotations = setProjectAnnotations([preview])
const { Default, Disabled } = composeStories(inputStories)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('IME confirmation preserves the draft until the next Enter adds the complete tag', async () => {
  await Default.run()
  const canvas = within(document.body)
  const input = canvas.getByRole('textbox', { name: '노트 태그' })
  await fireEvent.input(input, { target: { value: ' 나들이 ' } })
  for (const composition of [{ isComposing: true }, { keyCode: 229 }]) {
    await fireEvent.keyDown(input, { key: 'Enter', ...composition })
    expect(canvas.queryByRole('button', { name: '나들이 태그 삭제' })).toBeNull()
  }
  await fireEvent.keyDown(input, { key: 'Enter' })
  expect(canvas.getByRole('button', { name: '나들이 태그 삭제' })).toBeDefined()
  expect(canvas.getByRole('status').textContent).toContain('추가했습니다')
  expect(document.activeElement).toBe(input)
  await userEvent.keyboard('{Backspace}')
  expect(canvas.queryByRole('button', { name: '나들이 태그 삭제' })).toBeNull()
  expect(canvas.getByRole('status').textContent).toContain('삭제했습니다')
  expect(document.activeElement).toBe(input)
})

test('adding by button rejects a duplicate and deleting by name returns focus to the input', async () => {
  await Default.run()
  const canvas = within(document.body)
  const input = canvas.getByRole('textbox')
  const add = canvas.getByRole('button', { name: '추가' })
  await fireEvent.input(input, { target: { value: ' Spring ' } })
  await userEvent.click(add)
  await fireEvent.input(input, { target: { value: 'spring' } })
  await userEvent.click(add)
  expect(canvas.getAllByRole('listitem')).toHaveLength(3)
  expect(canvas.getByRole('status').textContent).toContain('이미 있습니다')
  expect(input.getAttribute('aria-invalid')).toBe('true')
  await userEvent.click(canvas.getByRole('button', { name: 'Spring 태그 삭제' }))
  expect(canvas.getAllByRole('listitem')).toHaveLength(2)
  expect(input.getAttribute('aria-invalid')).toBeNull()
  expect(document.activeElement).toBe(input)
})

test('disabled input keeps tags readable and blocks editing and removal', async () => {
  await Disabled.run()
  const canvas = within(document.body)
  expect(canvas.getAllByRole('listitem')).toHaveLength(2)
  expect(canvas.getByRole('textbox').hasAttribute('disabled')).toBe(true)
  for (const button of canvas.getAllByRole('button')) expect(button.hasAttribute('disabled')).toBe(true)
})
