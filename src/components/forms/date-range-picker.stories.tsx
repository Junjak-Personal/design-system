import { useState, type ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent } from 'storybook/test'
import { useLocale } from '../../locale'
import { DateRangePicker } from './date-range-picker'

function Example({ limited = false, layout = 'range' }: {
  limited?: boolean; layout?: ComponentProps<typeof DateRangePicker>['layout']
}) {
  const [range, setRange] = useState(limited ? { start: '2026-11-01', end: '2026-11-30' } : { start: '', end: '' })
  const copy = { ko: ['공개 기간', '시작일', '종료일'], en: ['Publication period', 'Start date', 'End date'], ja: ['公開期間', '開始日', '終了日'] }[useLocale()]
  return <div className="mx-auto max-w-lg p-4">
    <DateRangePicker name="period" layout={layout} label={copy[0]} startLabel={copy[1]} endLabel={copy[2]} value={range} onValueChange={setRange}
      min={limited ? "2026-01-01" : undefined} max={limited ? "2026-12-31" : undefined} required />
  </div>
}
const meta = { title: 'UI/Form/Date Range Picker', component: Example, tags: ['autodocs'],
  argTypes: { layout: { control: 'inline-radio', options: ['range', 'split', 'fields'] } } } satisfies Meta<typeof Example>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '한 달력', args: { layout: 'range' } }
export const Split: Story = { name: '시작일과 종료일 달력', args: { layout: 'split', limited: true } }
export const Fields: Story = { name: '날짜 필드 두 개', args: { layout: 'fields' } }
export const RangeBounds: Story = {
  args: { layout: 'fields', limited: true }, tags: ['verification'],
  play: async ({ canvas, userEvent }) => {
    const start = canvas.getByTestId('form-period-start-input')
    const end = canvas.getByTestId('form-period-end-input')
    await expect(end).toHaveAttribute('min', '2026-11-01')
    await fireEvent.input(start, { target: { value: '2026-11-12' } })
    await expect(end).toHaveAttribute('min', '2026-11-12')
    await userEvent.click(canvas.getByTestId('date-period-end-open'))
    await expect(canvas.getByTestId('date-period-end-select-2026-11-11')).toBeDisabled()
    await userEvent.click(canvas.getByTestId('date-period-end-select-2026-11-12'))
    await expect(end).toHaveValue('2026-11-12')
    await expect(start).toHaveAttribute('max', '2026-11-12')
    await userEvent.click(canvas.getByTestId('date-period-start-clear'))
    await expect(end).toHaveAttribute('min', '2026-01-01')
  },
}

export const RangeSelection: Story = {
  args: { layout: 'range', limited: true }, tags: ['verification'],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByTestId('date-period-open')
    await userEvent.click(trigger)
    await userEvent.click(canvas.getByTestId('date-period-select-2026-11-19'))
    await expect(trigger).toHaveTextContent('2026-11-01 ~ 2026-11-30')
    await userEvent.keyboard('{Escape}')
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await userEvent.click(canvas.getByTestId('date-period-select-2026-11-19'))
    await userEvent.hover(canvas.getByTestId('date-period-select-2026-11-13'))
    await expect(canvas.getByTestId('date-period-select-2026-11-16').closest('td')).toHaveAttribute('data-range', 'middle')
    await expect(trigger).toHaveTextContent('2026-11-01 ~ 2026-11-30')
    await userEvent.click(canvas.getByTestId('date-period-select-2026-11-13'))
    await expect(trigger).toHaveTextContent('2026-11-13 ~ 2026-11-19')
    await expect(canvas.getByTestId('form-period-start-input')).toHaveValue('2026-11-13')
    await expect(canvas.getByTestId('form-period-end-input')).toHaveValue('2026-11-19')
    await expect(trigger).toHaveFocus()
  },
}

export const SplitSelection: Story = {
  args: { layout: 'split', limited: true }, tags: ['verification'],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByTestId('date-period-open')
    await userEvent.click(trigger)
    await userEvent.click(canvas.getByTestId('date-period-start-next'))
    await userEvent.click(canvas.getByTestId('date-period-start-select-2026-12-05'))
    await expect(trigger).toHaveTextContent('2026-11-01 ~ 2026-11-30')
    await expect(canvas.getByTestId('date-period-end-select-2026-12-04')).toBeDisabled()
    await userEvent.click(canvas.getByTestId('date-period-end-select-2026-12-08'))
    await expect(trigger).toHaveTextContent('2026-12-05 ~ 2026-12-08')
    await userEvent.click(canvas.getByTestId('date-period-clear'))
    await expect(trigger).toHaveTextContent('YYYY-MM-DD ~ YYYY-MM-DD')
    await expect(canvas.getByTestId('form-period-start-input')).toBeInvalid()
  },
}
