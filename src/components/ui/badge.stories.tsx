import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Badge, CountBadge, type BadgeTone } from './badge'

const copy = {
  ko: { neutral: '초안', info: '검토 중', success: '승인됨', warning: '수정 필요', danger: '반려됨', inbox: '받은 편지함' },
  en: { neutral: 'Draft', info: 'In review', success: 'Approved', warning: 'Changes requested', danger: 'Declined', inbox: 'Inbox' },
  ja: { neutral: '下書き', info: '審査中', success: '承認済み', warning: '要修正', danger: '却下', inbox: '受信トレイ' },
}

const tones: readonly BadgeTone[] = ['neutral', 'info', 'success', 'warning', 'danger']
const meta = { title: 'UI/Data/Badge', component: Badge, tags: ['autodocs'] } satisfies Meta<typeof Badge>
export default meta
export const States: StoryObj<typeof meta> = {
  render: function Preview() {
    const text = copy[useLocale()]
    return <div className="flex flex-wrap items-center gap-2">{tones.map(tone =>
      <Badge key={tone} tone={tone}>{text[tone]}</Badge>)}</div>
  },
}
export const Notifications = {
  args: { count: 124, showZero: false },
  argTypes: { count: { control: { type: 'number', min: 0, step: 1 } }, showZero: { control: 'boolean' } },
  render: function Preview({ count, showZero }) {
    const text = copy[useLocale()]
    return <span className="inline-flex items-center gap-2 text-sm font-medium">{text.inbox}<CountBadge count={count} showZero={showZero} /></span>
  },
} satisfies StoryObj<typeof CountBadge>
