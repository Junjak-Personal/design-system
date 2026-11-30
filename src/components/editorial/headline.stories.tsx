import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { AnimatedHeadline } from './animated-headline'

const samples = { ko: '오늘의 개발 기록', en: 'Today in development', ja: '今日の開発記録' }
const meta = {
  title: 'UI/Editorial/Animated Headline', component: AnimatedHeadline,
  args: { text: '', direction: 'up' },
  argTypes: { text: { control: 'text' }, direction: { control: 'inline-radio', options: ['up', 'left'] } },
  render: function Headline(args) {
    const sample = samples[useLocale()]
    return <AnimatedHeadline {...args} text={args.text || sample} />
  },
} satisfies Meta<typeof AnimatedHeadline>
export default meta
export const Default: StoryObj<typeof meta> = {}
