import type { Meta, StoryObj } from '@storybook/react-vite'
import { NivocaSettings } from './settings'
import { QuizStatistics } from '../../../stories/charts/quiz-statistics-preview'

const meta = {
  title: 'Examples/App/Settings',
  component: NivocaSettings,
  parameters: { layout: 'padded' },
  render: (args, { globals }) => {
    const appearance = globals.theme === 'light' || globals.theme === 'dark' ? globals.theme : 'system'
    return <NivocaSettings {...args} appearance={args.appearance ?? appearance} statistics={<QuizStatistics />} />
  },
} satisfies Meta<typeof NivocaSettings>
export default meta
export const Default: StoryObj<typeof meta> = {}
