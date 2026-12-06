import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Tabs } from './tabs'

const copy = {
  ko: { label: '단어 정보', meaning: '뜻', meaningBody: '木漏れ日 · 나뭇잎 사이로 비치는 햇빛', reading: '읽기', readingBody: 'こもれび · komorebi', example: '예문', exampleBody: '木漏れ日が差す道を歩いた。 · 나뭇잎 사이로 햇빛이 비치는 길을 걸었다.' },
  en: { label: 'Word information', meaning: 'Meaning', meaningBody: '木漏れ日 · Sunlight filtering through leaves', reading: 'Reading', readingBody: 'こもれび · komorebi', example: 'Example', exampleBody: '木漏れ日が差す道を歩いた。 · I walked along a path dappled with sunlight.' },
  ja: { label: '単語の情報', meaning: '意味', meaningBody: '木漏れ日 · 葉の間から差し込む日光', reading: '読み方', readingBody: 'こもれび · komorebi', example: '例文', exampleBody: '木漏れ日が差す道を歩いた。' },
}

function WordTabs({ disableReading = false }: { disableReading?: boolean }) {
  const text = copy[useLocale()]
  const [value, setValue] = useState('meaning')
  return <section className="mx-auto max-w-xl">
    <h2 className="mb-3 text-lg font-semibold">{text.label}</h2>
    <Tabs label={text.label} value={value} onValueChange={setValue} items={[
      { value: 'meaning', label: text.meaning, panel: text.meaningBody },
      { value: 'reading', label: text.reading, panel: text.readingBody, disabled: disableReading },
      { value: 'example', label: text.example, panel: text.exampleBody },
    ]} />
  </section>
}

const meta = { title: 'UI/Navigation/Tabs', component: WordTabs, args: { disableReading: false } } satisfies Meta<typeof WordTabs>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const DisabledTab: Story = { args: { disableReading: true } }
