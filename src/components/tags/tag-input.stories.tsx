import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale, type Locale } from '../../locale'
import { TagInput } from './tag-input'

const copy = {
  ko: { label: '노트 태그', placeholder: '새 태그 입력', first: '산책', second: '서울숲' },
  en: { label: 'Note tags', placeholder: 'Enter a new tag', first: 'Walking', second: 'Seoul Forest' },
  ja: { label: 'ノートのタグ', placeholder: '新しいタグを入力', first: '散歩', second: 'ソウルの森' },
}

function NoteTags({ locale, disabled }: { locale: Locale; disabled: boolean }) {
  const text = copy[locale]
  const [tags, setTags] = useState([text.first, text.second])
  return <div className="mx-auto w-full max-w-lg">
    <TagInput name="tags" label={text.label} placeholder={text.placeholder} value={tags} onValueChange={setTags} disabled={disabled} />
  </div>
}

function TagInputExample({ disabled }: { disabled: boolean }) {
  const locale = useLocale()
  return <NoteTags key={locale} locale={locale} disabled={disabled} />
}

const meta = { title: 'UI/Form/Tag Input', component: TagInputExample, args: { disabled: false } } satisfies Meta<typeof TagInputExample>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Disabled: Story = { args: { disabled: true } }
