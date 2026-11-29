import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent } from 'storybook/test'
import { useLocale } from '../../locale'
import { DateRangePicker } from './date-picker'

function Example({ limited = false }: { limited?: boolean }) {
  const [range, setRange] = useState(limited ? { start: '2026-11-01', end: '2026-11-30' } : { start: '', end: '' })
  const copy = { ko: ['공개 기간', '시작일', '종료일'], en: ['Publication period', 'Start date', 'End date'], ja: ['公開期間', '開始日', '終了日'] }[useLocale()]
  return <div className="mx-auto max-w-2xl p-4">
    <DateRangePicker name="period" label={copy[0]} startLabel={copy[1]} endLabel={copy[2]} value={range} onValueChange={setRange}
      min={limited ? "2026-01-01" : undefined} max={limited ? "2026-12-31" : undefined} required />
  </div>
}
const meta = { title: 'UI/Form/Date Range Picker', component: Example, tags: ['autodocs'] } satisfies Meta<typeof Example>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const RangeBounds: Story = {
  args: { limited: true }, tags: ['verification'],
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
