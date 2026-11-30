import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { DetailSection } from './index'

const sample = {
  ko: { title: '문서 정보', kind: '형식', value: '학습 노트', language: '언어', locale: '일본어' },
  en: { title: 'Document details', kind: 'Type', value: 'Study note', language: 'Language', locale: 'Japanese' },
  ja: { title: '文書情報', kind: '種類', value: '学習ノート', language: '言語', locale: '日本語' },
}
function Preview() {
  const text = sample[useLocale()]
  return <div className="mx-auto max-w-lg"><DetailSection title={text.title}>
    <dl className="grid grid-cols-2 gap-4">
      <div><dt className="text-sm text-muted-foreground">{text.kind}</dt><dd>{text.value}</dd></div>
      <div><dt className="text-sm text-muted-foreground">{text.language}</dt><dd>{text.locale}</dd></div>
    </dl>
  </DetailSection></div>
}

const meta = { title: 'UI/Layout/Detail Section', component: DetailSection, render: () => <Preview /> } satisfies Meta<typeof DetailSection>
export default meta
export const Default: StoryObj = {}
