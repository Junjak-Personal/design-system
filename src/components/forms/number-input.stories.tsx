import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { useLocale } from '../../locale'
import { NumberInput } from './number-input'

function Example() {
  const [value,setValue] = useState('1')
  const label = { ko: '학습 시간', en: 'Study hours', ja: '学習時間' }[useLocale()]
  return <div className="mx-auto max-w-xs p-4"><NumberInput name="hours" label={label} value={value} onValueChange={setValue}
    min={0} max={2} step={0.5} /></div>
}
const meta = { title: 'UI/Form/Number Input', component: Example, tags: ['autodocs'] } satisfies Meta<typeof Example>
export default meta
export const Default: StoryObj<typeof meta> = { name: '기본' }
export const FractionalStep: StoryObj<typeof meta> = { tags: ['verification'], play: async ({canvas,userEvent}) => {
  const add = canvas.getByTestId('number-hours-increase')
  await userEvent.click(add)
  await expect(canvas.getByRole('spinbutton')).toHaveValue(1.5)
  await userEvent.click(add)
  await expect(add).toBeDisabled()
  await userEvent.click(canvas.getByTestId('number-hours-decrease'))
  await expect(canvas.getByRole('spinbutton')).toHaveValue(1.5)
} }
