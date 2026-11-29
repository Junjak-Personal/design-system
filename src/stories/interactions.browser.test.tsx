import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { userEvent, waitFor, within } from 'storybook/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import preview from '../../.storybook/preview'
import * as search from '../components/forms/search.stories'
import * as settings from '../components/forms/settings.stories'
import * as shell from '../components/layout/app-shell.stories'
import * as dialog from '../components/layout/adaptive-dialog.stories'
import * as quiz from '../patterns/app/daily-quiz.stories'
import * as theme from './Theme.stories'
import * as dates from '../components/forms/date-picker.stories'
import * as ranges from '../components/forms/date-range-picker.stories'
import * as numbers from '../components/forms/number-input.stories'
import * as checkboxes from '../components/forms/checkbox-list.stories'
import * as data from '../components/data/data-table.stories'
import * as header from '../components/layout/header.stories'
import * as footer from '../components/layout/footer.stories'

const annotations = setProjectAnnotations([preview])
const { CommitAndClear } = composeStories(search)
const { SaveAndRestore } = composeStories(settings)
const { Navigation } = composeStories(shell)
const { Focus } = composeStories(dialog)
const { Default: DailyQuiz } = composeStories(quiz)
const { Default: ThemeGuide } = composeStories(theme)
const { CalendarSelection } = composeStories(dates)
const { RangeBounds } = composeStories(ranges)
const { FractionalStep } = composeStories(numbers)
const { SelectAvailable } = composeStories(checkboxes)
const { SortAndFilter } = composeStories(data)
const { Compact: CompactHeader } = composeStories(header)
const { Compact: CompactFooter } = composeStories(footer)

beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('typing leaves the displayed results unchanged until search is committed', async () => {
  await CommitAndClear.run()
})

test('workspace settings validate, save, and restore the saved values', async () => {
  await SaveAndRestore.run()
})

test('moving a book exposes it in the archive', async () => {
  await Navigation.run()
})

test('a dialog restores focus and submits the edited value', async () => {
  await Focus.run()
  expect(document.querySelector('[data-testid="dialog-name-output"]')?.textContent).toBe('Atlas')
})

test('grading two quiz cards records the selected ratings', async () => {
  await DailyQuiz.run()
  const canvas = within(document.body)
  await userEvent.click(canvas.getByTestId('daily-quiz-choice-select-1'))
  await userEvent.click(canvas.getByTestId('daily-quiz-easy-submit'))
  await userEvent.click(canvas.getByTestId('daily-quiz-choice-select-1'))
  await userEvent.click(canvas.getByTestId('daily-quiz-next-submit'))
  expect(canvas.getByText('쉬움').nextElementSibling?.textContent).toBe('1')
  expect(canvas.getByText('다시').nextElementSibling?.textContent).toBe('1')
})

test('light and dark panels keep their own surface colors and share the product brand', async () => {
  await ThemeGuide.run()
  const canvas = within(document.body)
  const lightButton = canvas.getByTestId('theme-note-save-light')
  const darkButton = canvas.getByTestId('theme-note-save-dark')
  const lightPanel = lightButton.closest('.ds-theme')
  const darkPanel = darkButton.closest('.ds-theme')
  if (!lightPanel || !darkPanel) throw new Error('Both theme samples must be mounted')
  expect(getComputedStyle(lightPanel).backgroundColor).toBe('rgb(255, 255, 255)')
  expect(getComputedStyle(darkPanel).backgroundColor).toBe('rgb(10, 10, 10)')
  expect(getComputedStyle(lightButton).backgroundColor).toBe('rgb(38, 98, 76)')
  expect(getComputedStyle(darkButton).backgroundColor).toBe('rgb(38, 98, 76)')
})

test('sorting, paging and committed search preserve the table result order', async () => {
  await SortAndFilter.run()
})

test('the compact header exposes its navigation and the footer keeps utility links accessible', async () => {
  await CompactHeader.run()
  const page = within(document.body)
  const menu = await page.findByTestId('header-menu-toggle')
  await userEvent.click(menu)
  await waitFor(() => expect(menu.getAttribute('aria-expanded')).toBe('true'))
  expect(page.getByTestId('header-section-open-1').getAttribute('href')).toBe('#places')
  await userEvent.click(menu)
  await waitFor(() => expect(menu.getAttribute('aria-expanded')).toBe('false'))
  await CompactFooter.run()
  expect(page.getByTestId('footer-utility-open-0').getAttribute('href')).toBe('#guide')
})

test('keyboard date selection reaches leap day, returns focus and clears', async () => {
  await CalendarSelection.run()
})

test('each date range endpoint limits the other endpoint', async () => {
  await RangeBounds.run()
})

test('number inputs step by the configured fraction', async () => {
  await FractionalStep.run()
})

test('select all preserves disabled choices', async () => {
  await SelectAvailable.run()
})
