import { afterEach, beforeAll, expect, test, vi } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { fireEvent, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../../.storybook/preview'
import * as tableStories from './data-table.stories'

const annotations = setProjectAnnotations([preview])
const { Default, CustomCells } = composeStories(tableStories)
beforeAll(annotations.beforeAll)
afterEach(() => { vi.restoreAllMocks(); document.body.replaceChildren() })

test('VTable draws the sorted page, highlights a selected record and follows the current theme', async () => {
  const draw = vi.spyOn(CanvasRenderingContext2D.prototype, 'fillText')
  const drawn = (label: string) => draw.mock.calls.some(([text]) => text === label)
  await Default.run()
  const screen = within(document.body)
  const region = await screen.findByTestId('table-grid-view')
  await waitFor(() => expect(drawn('Atlas')).toBe(true))
  const canvas = region.querySelector('canvas')
  if (!canvas) throw new Error('Missing VTable canvas')
  const rect = canvas.getBoundingClientRect()
  const ratio = canvas.width / rect.width
  const pixel = (x: number, y: number) =>
    Array.from(canvas.getContext('2d')!.getImageData(Math.floor(x * ratio), Math.floor(y * ratio), 1, 1).data)
  const clickCell = (x: number, y: number) => userEvent.pointer({
    target: canvas, coords: { x: rect.left + x, y: rect.top + y }, keys: '[MouseLeft]',
  })
  await clickCell(rect.width / 2, 19)
  await waitFor(() => {
    expect(drawn('Fern')).toBe(true)
    expect(screen.getByText(/쪽 수 · 오름차순/)).toBeTruthy()
  })
  const before = pixel(30, 65)
  await clickCell(18, 54)
  await waitFor(() => expect(pixel(30, 65)).not.toEqual(before))
  const headerBefore = pixel(24, 4)
  const root = document.documentElement
  const previous = root.className
  try {
    const darker = getComputedStyle(region).colorScheme !== 'dark'
    root.classList.toggle('dark', darker)
    root.classList.toggle('light', !darker)
    await waitFor(() => expect(pixel(24, 4)).not.toEqual(headerBefore))
  } finally {
    root.className = previous
  }
  draw.mockClear()
  await fireEvent.input(screen.getByTestId('search-editions-input'), { target: { value: 'Echo' } })
  await userEvent.click(screen.getByTestId('search-editions-submit'))
  await waitFor(() => expect(drawn('Echo')).toBe(true))
  await userEvent.click(screen.getByTestId('table-view-toggle'))
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(2)
  expect(screen.getByRole('cell', { name: 'Echo' })).toBeTruthy()
})

test('React-rendered cells retain their elements in the semantic table', async () => {
  await CustomCells.run()
  const screen = within(document.body)
  expect(screen.getByText('Atlas').tagName).toBe('STRONG')
  expect(screen.queryByTestId('table-grid-view')).toBeNull()
})
