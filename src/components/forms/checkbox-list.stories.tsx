import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { useLocale } from '../../locale'
import { CheckboxList } from './checkbox-list'

function Example({ empty = false }: { empty?: boolean }) {
  const [value,setValue] = useState(['ko'])
  const copy = {
    ko: ['표시할 언어', '전체 선택', '선택할 언어가 없습니다.'],
    en: ['Visible languages', 'Select all', 'No languages available.'],
    ja: ['表示する言語', 'すべて選択', '選択できる言語がありません。'],
  }[useLocale()]
  const options = [{ value: 'ko', label: '한국어' }, { value: 'en', label: 'English' }, { value: 'ja', label: '日本語', disabled: true }]
  return <div className="mx-auto max-w-md p-4"><CheckboxList name="language" label={copy[0]} selectAllLabel={copy[1]} emptyLabel={copy[2]}
    options={empty ? [] : options} value={value} onValueChange={setValue} /></div>
}
const meta = { title: 'UI/Form/Checkbox List', component: Example, tags: ['autodocs'] } satisfies Meta<typeof Example>
export default meta
export const Default: StoryObj<typeof meta> = { name: '기본' }
export const Empty: StoryObj<typeof meta> = { args: { empty: true } }
export const SelectAvailable: StoryObj<typeof meta> = { tags: ['verification'], play: async ({canvas,userEvent}) => {
  const all = canvas.getByTestId('checkbox-language-all')
  await expect(all).toBePartiallyChecked()
  await userEvent.click(all)
  await expect(canvas.getByTestId('checkbox-language-select-1')).toBeChecked()
  await expect(canvas.getByTestId('checkbox-language-select-2')).not.toBeChecked()
  await userEvent.click(all)
  await expect(canvas.getByTestId('checkbox-language-select-0')).not.toBeChecked()
} }
