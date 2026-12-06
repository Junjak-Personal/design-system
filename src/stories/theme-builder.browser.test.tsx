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
  await waitFor(() => expect(canvas.getByRole('status').textContent).toBe('복사했습니다.'))
  await userEvent.click(canvas.getByTestId('builder-theme-reset'))
  expect(canvas.getByRole('status').textContent).toBe('')
  expect(canvas.getByTestId<HTMLInputElement>('builder-primary-input').value).toBe('#3d5a80')
  await waitFor(() => expect(getComputedStyle(save).borderTopLeftRadius).toBe('8px'))
})

test('when clipboard access is denied the builder opens and selects the exact code for manual copying', async () => {
  await Default.run()
  const page = within(document.body)
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('Clipboard unavailable', 'NotAllowedError'))
  await userEvent.click(page.getByTestId('builder-code-copy'))
  const code = page.getByTestId<HTMLTextAreaElement>('builder-code-read')
  await waitFor(() => expect(document.activeElement).toBe(code))
  expect(code.closest('details')?.open).toBe(true)
  expect(code.selectionStart).toBe(0)
  expect(code.selectionEnd).toBe(code.value.length)
  expect(page.getByRole('status').textContent).toBe('코드를 선택했습니다. 복사 단축키로 복사하세요.')
  await userEvent.click(page.getByTestId('builder-theme-reset'))
  expect(page.getByRole('status').textContent).toBe('')
})

test('the preview shows a status badge only for a real change or a completed save', async () => {
  await Default.run()
  const card = within(within(document.body).getByTestId('builder-card-preview'))
  const name = card.getByTestId<HTMLInputElement>('builder-name-input')
  const original = name.value
  expect(card.queryByText('저장 전')).toBeNull()
  await fireEvent.input(name, { target: { value: original + '!' } })
  expect(card.getByText('저장 전').getAttribute('data-tone')).toBe('warning')
  await fireEvent.input(name, { target: { value: original } })
  expect(card.queryByText('저장 전')).toBeNull()
  await fireEvent.input(name, { target: { value: '새 이름' } })
  await userEvent.click(card.getByTestId('builder-preview-save'))
  expect(card.getByText('저장됨').getAttribute('data-tone')).toBe('success')
  await fireEvent.input(name, { target: { value: '다른 이름' } })
  await userEvent.click(card.getByTestId('builder-preview-cancel'))
  expect(name.value).toBe('새 이름')
  expect(card.queryByText('저장됨')).toBeNull()
  expect(card.queryByText('저장 전')).toBeNull()
})
