import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { useLocale } from '../../locale'
import { DatePicker } from './date-picker'

function Example({ disabled = false, limited = false, empty = false }: { disabled?: boolean; limited?: boolean; empty?: boolean }) {
  const [date, setDate] = useState(limited ? '2024-02-28' : empty ? '' : '2026-09-15')
  const copy = {
    ko: ['공개일', '2월 1일부터 3월 31일까지 선택할 수 있습니다.'],
    en: ['Publication date', 'Choose a date between February 1 and March 31.'],
    ja: ['公開日', '2月1日から3月31日まで選択できます。'],
  }[useLocale()]
  return <div className="mx-auto max-w-md p-4">
    <DatePicker label={copy[0]} description={limited ? copy[1] : undefined} name="publish" value={date} onValueChange={setDate}
      min={limited ? "2024-02-01" : undefined} max={limited ? "2024-03-31" : undefined} disabled={disabled} />
  </div>
}

const meta = { title: 'UI/Form/Date Picker', component: Example, tags: ['autodocs'] } satisfies Meta<typeof Example>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Empty: Story = { args: { empty: true } }
export const Restricted: Story = { args: { limited: true } }
export const Disabled: Story = { args: { disabled: true } }
export const CalendarSelection: Story = {
  args: { limited: true }, tags: ['verification'],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByTestId('form-publish-input')
    const trigger = canvas.getByTestId('date-publish-open')
    await userEvent.click(trigger)
    await expect(canvas.getByRole('dialog')).toBeVisible()
    await expect(canvas.getByTestId('date-publish-previous')).toBeDisabled()
    await expect(canvas.getByTestId('date-publish-select-2024-02-28')).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}{Enter}')
    await expect(input).toHaveValue('2024-02-29')
    await expect(trigger).toHaveFocus()
    await userEvent.click(canvas.getByTestId('date-publish-clear'))
    await expect(input).toHaveValue('')
  },
}


export const MonthAndYear: Story = {
  name: '월 · 연도 선택',
  play: async ({ canvas, userEvent }) => {
    const find = (suffix: string) => canvas.getByTestId('date-publish-' + suffix)
    await userEvent.click(find('open'))
    await userEvent.click(find('choose-year'))
    await expect(find('year-2026')).toHaveFocus()
    await userEvent.click(find('next-page'))
    await userEvent.click(find('year-2030'))
    await expect(find('month-9')).toHaveFocus()
    await userEvent.click(find('month-3'))
    await expect(find('choose-month')).toHaveFocus()
    await expect(canvas.getByTestId('form-publish-input')).toHaveValue('2026-09-15')
    await userEvent.click(find('select-2030-03-01'))
    await expect(canvas.getByTestId('form-publish-input')).toHaveValue('2030-03-01')
    await expect(find('open')).toHaveFocus()
  },
}
