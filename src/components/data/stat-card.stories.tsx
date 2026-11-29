import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { StatCard } from './stat-card'

function Metric() {
  const [label, description] = { ko: ['발행한 책', '올해 출판 목록'], en: ['Published titles', 'This year’s catalog'], ja: ['出版点数', '今年の出版一覧'] }[useLocale()]
  return <div className="mx-auto max-w-sm p-4"><StatCard label={label} value="124" description={description} /></div>
}
const meta = { title: 'UI/Data/Stat Card', component: Metric } satisfies Meta<typeof Metric>
export default meta
export const Default: StoryObj<typeof meta> = { name: '기본' }
