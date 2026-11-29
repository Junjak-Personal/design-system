import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { DescriptionList } from './description-list'

function Details() {
  const copy = {
    ko: ['판본 정보', '제목', '판형', '소프트커버', '발행일'],
    en: ['Edition details', 'Title', 'Binding', 'Paperback', 'Publication date'],
    ja: ['版の詳細', 'タイトル', '装丁', 'ソフトカバー', '発行日'],
  }[useLocale()]
  return <section className="mx-auto grid max-w-lg gap-4 p-4"><h2 className="text-xl font-semibold">{copy[0]}</h2>
    <DescriptionList label={copy[0]} items={[{ id: 'title', term: copy[1], value: 'Atlas' }, { id: 'binding', term: copy[2], value: copy[3] },
      { id: 'date', term: copy[4], value: <time dateTime="2026-10-12">2026-10-12</time> }]} /></section>
}
const meta = { title: 'UI/Data/Description List', component: Details } satisfies Meta<typeof Details>
export default meta
export const Default: StoryObj<typeof meta> = { name: '기본' }
