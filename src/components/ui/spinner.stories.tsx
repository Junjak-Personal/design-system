import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Spinner } from './spinner'

const labels = { ko: '단어장 불러오는 중', en: 'Loading vocabulary', ja: '単語帳を読み込み中' }
const meta = { title: 'UI/Feedback/Spinner', component: Spinner, tags: ['autodocs'] } satisfies Meta<typeof Spinner>
export default meta
export const WithLabel: StoryObj<typeof Spinner> = {
  render: function Preview() {
    return <span role="status" className="inline-flex items-center gap-2 text-sm">
      <Spinner className="text-accent-foreground" />{labels[useLocale()]}
    </span>
  },
}
