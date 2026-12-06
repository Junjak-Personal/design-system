import { beforeAll, afterEach, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { userEvent, within } from 'storybook/test'
import preview from '../../../../.storybook/preview'
import * as stories from './settings.stories'

const annotations = setProjectAnnotations([preview])
const { Default } = composeStories(stories)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('quiz settings keep saved values, derive card counts, and restore the launching row focus', async () => {
  await Default.run()
  const page = within(document.body)
  await userEvent.click(page.getByTestId('settings-quiz-open'))
  expect(document.activeElement).toBe(page.getByRole('heading', { level: 1, name: '퀴즈 설정' }))
  const save = page.getByTestId('settings-quiz-save')
  expect(save.hasAttribute('disabled')).toBe(true)
  expect(page.getByTestId('settings-follow-open').textContent).toContain('꺼짐')

  const daily = page.getByTestId('settings-daily-open')
  await userEvent.click(daily)
  const picker = within(page.getByRole('dialog', { name: '하루 카드 수' }))
  expect(picker.getByRole('button', { name: '20' }).getAttribute('aria-pressed')).toBe('true')
  expect(document.activeElement).toBe(picker.getByRole('button', { name: '20' }))
  await userEvent.click(picker.getByRole('button', { name: '30' }))
  expect(document.activeElement).toBe(daily)
  await userEvent.click(page.getByTestId('settings-example-open'))
  await userEvent.click(page.getByTestId('settings-example-select-50'))
  expect(page.getAllByText('50% · 15장')).toHaveLength(2)
  const reminder = page.getByTestId('settings-follow-open')
  const hint = '매일 학습 알림이 켜져 있을 때 적용되는 간격이에요.'
  expect(document.getElementById(reminder.getAttribute('aria-describedby') ?? '')?.textContent).toBe(hint)
  await userEvent.click(reminder)
  expect(within(page.getByRole('dialog')).getByText(hint)).toBeTruthy()
  await userEvent.click(page.getByTestId('settings-follow-select-3'))
  await userEvent.click(page.getByRole('switch', { name: '매일 학습 알림' }))
  await userEvent.click(save)
  expect(save.hasAttribute('disabled')).toBe(true)
  expect(page.getByText('퀴즈 설정을 저장했어요.').getAttribute('role')).toBe('status')

  await userEvent.click(page.getByTestId('settings-quiz-back'))
  expect(document.activeElement).toBe(page.getByTestId('settings-quiz-open'))
  await userEvent.keyboard('{Enter}')
  expect(page.getByTestId('settings-daily-open').textContent).toContain('30')
  expect(page.getByTestId('settings-follow-open').textContent).toContain('3시간 뒤')
})

test('unsaved quiz edits can be reviewed or discarded', async () => {
  await Default.run()
  const page = within(document.body)
  await userEvent.click(page.getByTestId('settings-quiz-open'))
  await userEvent.click(page.getByTestId('settings-level-open'))
  await userEvent.click(page.getByTestId('settings-level-select-3'))
  const back = page.getByTestId('settings-quiz-back')
  await userEvent.click(back)
  await userEvent.click(page.getByTestId('settings-changes-keep'))
  expect(document.activeElement).toBe(back)
  expect(page.getByTestId('settings-level-open').textContent).toContain('N3')
  await userEvent.click(back)
  await userEvent.click(page.getByTestId('settings-changes-discard'))
  expect(document.activeElement).toBe(page.getByTestId('settings-quiz-open'))
  await userEvent.keyboard('{Enter}')
  expect(page.getByTestId('settings-level-open').textContent).toContain('전체')
  expect(page.getByTestId('settings-quiz-save').hasAttribute('disabled')).toBe(true)
})

test('language and appearance apply inside the preview without mutating the surrounding document', async () => {
  await Default.run()
  const page = within(document.body)
  const root = document.documentElement
  const initialLanguage = root.lang
  const initialScheme = getComputedStyle(root).colorScheme
  await userEvent.click(page.getByTestId('settings-language-open'))
  await userEvent.click(page.getByTestId('settings-language-select-ja'))
  const previewPanel = page.getByRole('heading', { level: 1, name: '設定' }).closest('[lang]')
  expect(previewPanel?.getAttribute('lang')).toBe('ja')
  await userEvent.click(page.getByTestId('settings-theme-open'))
  await userEvent.click(page.getByTestId('settings-theme-select-dark'))
  if (!previewPanel) throw new Error('Expected the settings preview')
  expect(getComputedStyle(previewPanel).colorScheme).toBe('dark')
  expect(root.lang).toBe(initialLanguage)
  expect(getComputedStyle(root).colorScheme).toBe(initialScheme)
  const statistics = page.getByTestId('settings-statistics-open')
  await userEvent.click(statistics)
  expect(page.getByRole('heading', { level: 1, name: 'クイズ統計' })).toBeTruthy()
  await userEvent.click(page.getByTestId('chart-period-select-7'))
  expect(page.getByTestId('chart-period-select-7').getAttribute('aria-pressed')).toBe('true')
  await userEvent.click(page.getByTestId('settings-statistics-back'))
  expect(document.activeElement).toBe(statistics)
  await userEvent.click(page.getByTestId('settings-quiz-open'))
  expect(page.getByRole('heading', { level: 1, name: 'クイズ設定' })).toBeTruthy()
})
