import { afterEach, beforeAll, expect, test, vi } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { fireEvent, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview'
import * as builder from './ThemeBuilder.stories'

const annotations = setProjectAnnotations([preview])
const { Default } = composeStories(builder)

beforeAll(annotations.beforeAll)
afterEach(() => { vi.restoreAllMocks(); document.body.replaceChildren() })

test('chosen colors, contrast and radius apply to real controls, code and reset', async () => {
  await Default.run()
  const canvas = within(document.body)
  const primary = canvas.getByTestId('builder-primary-input')
  const save = canvas.getByTestId('builder-preview-save')
  const cancel = canvas.getByTestId('builder-preview-cancel')
  save.style.transition = 'none'
  cancel.style.transition = 'none'
  await fireEvent.input(primary, { target: { value: '#ffffff' } })
  await fireEvent.input(canvas.getByTestId('builder-secondary-pick'), { target: { value: '#000000' } })
  await fireEvent.input(canvas.getByTestId('builder-radius-change'), { target: { value: '14' } })
  await waitFor(() => {
    expect(getComputedStyle(save).backgroundColor).toBe('rgb(255, 255, 255)')
    expect(getComputedStyle(save).color).toBe('rgb(0, 0, 0)')
    expect(getComputedStyle(cancel).backgroundColor).toBe('rgb(0, 0, 0)')
    expect(getComputedStyle(cancel).color).toBe('rgb(255, 255, 255)')
    expect(getComputedStyle(save).borderTopLeftRadius).toBe('14px')
    expect(getComputedStyle(canvas.getByTestId('builder-card-preview')).borderTopLeftRadius).toBe('28px')
  })
  await fireEvent.input(primary, { target: { value: '#ff' } })
  expect(primary.getAttribute('aria-invalid')).toBe('true')
  expect(getComputedStyle(save).backgroundColor).toBe('rgb(255, 255, 255)')
  await userEvent.selectOptions(canvas.getByTestId('builder-appearance-select'), 'dark')
  expect(canvas.getByTestId('builder-theme-preview').getAttribute('data-appearance')).toBe('dark')
  const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
  await userEvent.click(canvas.getByTestId('builder-code-copy'))
  const snippet = canvas.getByTestId<HTMLTextAreaElement>('builder-code-read').value
  expect(writeText).toHaveBeenCalledWith(snippet)
  expect(snippet).toContain('radius={14} appearance="dark"')
  expect(snippet).toContain('"background": "#000000"')
  await userEvent.click(canvas.getByTestId('builder-theme-reset'))
  expect(canvas.getByTestId<HTMLInputElement>('builder-primary-input').value).toBe('#3d5a80')
  await waitFor(() => expect(getComputedStyle(save).borderTopLeftRadius).toBe('8px'))
})
