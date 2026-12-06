import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { fireEvent, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview'
import * as foundation from './Foundation.stories'
import * as overview from './Overview.stories'
import * as controls from './WorkspaceControls.stories'
import * as showcase from './WordbookShowcase.stories'

const annotations = setProjectAnnotations([preview])
const { OneTimeCode, DeleteConfirmation, DailyGoalSlider } = composeStories(controls)
const { Icons } = composeStories(foundation)
const { Default: Overview } = composeStories(overview)
const { BentoAndMarquee } = composeStories(showcase)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('one field accepts a formatted code, preserves leading zeroes and clears stale errors', async () => {
  await OneTimeCode.run()
  const page = within(document.body)
  const input = page.getByRole<HTMLInputElement>('textbox')
  expect(input.autocomplete).toBe('one-time-code')
  await fireEvent.input(input, { target: { value: '111111' } })
  await userEvent.click(page.getByTestId('verification-code-check'))
  expect(page.getByRole('alert')).toBeTruthy()
  await fireEvent.input(input, { target: { value: ' ０１２-３４５ ' } })
  expect(input.value).toBe('012345')
  expect(page.queryByRole('alert')).toBeNull()
  await userEvent.click(page.getByTestId('verification-code-check'))
  expect(page.getByRole('status').textContent).toContain('확인했습니다')
})

test('destructive confirmation starts on cancel and only the confirm button removes the wordbook', async () => {
  await DeleteConfirmation.run()
  const page = within(document.body)
  const trigger = page.getByTestId('collection-book-action')
  await userEvent.click(trigger)
  const dialog = page.getByRole<HTMLDialogElement>('alertdialog')
  expect(dialog.open).toBe(true)
  expect(document.activeElement).toBe(page.getByTestId('alert-dialog-cancel'))
  await userEvent.click(page.getByTestId('alert-dialog-cancel'))
  await waitFor(() => expect(dialog.open).toBe(false))
  expect(document.activeElement).toBe(trigger)
  expect(page.getByRole('status').textContent).toBe('산책 단어장')
  await userEvent.click(trigger)
  await userEvent.click(page.getByTestId('alert-dialog-confirm'))
  await waitFor(() => expect(dialog.open).toBe(false))
  expect(page.getByRole('status').textContent).toContain('삭제했습니다')
})

test('slider values update the displayed goal and its accessible text', async () => {
  await DailyGoalSlider.run()
  const input = within(document.body).getByRole<HTMLInputElement>('slider')
  await fireEvent.input(input, { target: { value: '25' } })
  expect(input.valueAsNumber).toBe(25)
  expect(input.getAttribute('aria-valuetext')).toBe('25개')
})

test('the wordbook showcase can pause and navigate cards by controls or native scrolling', async () => {
  await BentoAndMarquee.run()
  const page = within(document.body)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const pause = page.getByTestId('marquee-motion-toggle')
    await userEvent.click(pause)
    expect(document.querySelector('[data-paused="true"]')).not.toBeNull()
    await userEvent.click(pause)
  }
  const start = page.getByTestId('shimmer-action-activate')
  await userEvent.click(start)
  const track = page.getByTestId('carousel-cards-scroll')
  await userEvent.click(page.getByTestId('carousel-card-next'))
  await waitFor(() => expect(page.getByTestId('carousel-card-select-1').getAttribute('aria-current')).toBe('true'))
  await userEvent.click(page.getByTestId('carousel-card-select-2'))
  await waitFor(() => expect(page.getByTestId('carousel-card-next').getAttribute('aria-disabled')).toBe('true'))
  track.scrollTo({ left: 0, behavior: 'instant' })
  await waitFor(() => expect(page.getByTestId('carousel-card-select-0').getAttribute('aria-current')).toBe('true'))
  await userEvent.click(start)
  expect(page.queryByTestId('carousel-cards-scroll')).toBeNull()
})

test('the catalog palette commits queries explicitly and exposes the selected story as a real link', async () => {
  await Overview.run()
  const page = within(document.body)
  await userEvent.click(page.getByTestId('command-palette-open'))
  const dialog = within(page.getByRole('dialog'))
  const input = dialog.getByRole('textbox')
  expect(document.activeElement).toBe(input)
  const count = dialog.getAllByRole('link').length
  await fireEvent.input(input, { target: { value: 'OneMissingComponent' } })
  expect(dialog.getAllByRole('link')).toHaveLength(count)
  await userEvent.keyboard('{Enter}')
  expect(dialog.getByRole('status')).toBeTruthy()
  await fireEvent.input(input, { target: { value: 'slider' } })
  await userEvent.keyboard('{Enter}{ArrowDown}')
  const result = dialog.getByRole('link', { name: 'Slider' })
  expect(document.activeElement).toBe(result)
  expect(result.getAttribute('href')).toContain('daily-goal-slider')
})

test('the icon toggle keeps a 20px glyph inside a 44px target and retains its name on activation', async () => {
  await Icons.run()
  const page = within(document.body)
  const button = page.getByRole('button', { name: '북마크', pressed: false })
  const glyph = button.querySelector('svg')
  expect(glyph?.getBoundingClientRect().width).toBe(20)
  expect(glyph?.getAttribute('aria-hidden')).toBe('true')
  expect([button.offsetWidth, button.offsetHeight]).toEqual([44, 44])
  button.focus()
  await userEvent.keyboard(' ')
  expect(page.getByRole('button', { name: '북마크', pressed: true })).toBe(button)
})
