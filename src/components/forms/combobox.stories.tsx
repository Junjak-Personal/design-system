import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { Combobox } from './combobox'

const copy = {
  ko: { label: '학습할 단어장', placeholder: '단어장 선택', reset: '선택 초기화', lists: ['기초 한자', '동사', '문법', '여행 회화', '여행 회화 심화'] },
  en: { label: 'Word list to study', placeholder: 'Choose a word list', reset: 'Clear selection', lists: ['Basic kanji', 'Verbs', 'Grammar', 'Travel', 'Travel advanced'] },
  ja: { label: '学習する単語帳', placeholder: '単語帳を選択', reset: '選択を解除', lists: ['基礎漢字', '動詞', '文法', '旅行会話', '旅行会話・応用'] },
}
function Example({ disabled = false }: { disabled?: boolean }) {
  const text = copy[useLocale()]
  const [value, setValue] = useState<string | null>(null)
  const options = text.lists.map((label, i) => ({ value: String(i), label, disabled: i === 1 }))
  return <div className="grid max-w-sm gap-3">
    <Combobox name="word-list" label={text.label} placeholder={text.placeholder}
      options={options} disabled={disabled} value={value} onValueChange={setValue} />
    <Button variant="outline" disabled={disabled} onClick={() => setValue(null)} className="justify-self-end" data-testid="combobox-example-reset">{text.reset}</Button>
  </div>
}
const meta = { title: 'UI/Form/Combobox', component: Example, tags: ['autodocs'], args: { disabled: false } } satisfies Meta<typeof Example>
export default meta
type Story = StoryObj<typeof meta>
export const SelectOnly: Story = {}
export const Disabled: Story = { args: { disabled: true } }
