import type { Meta, StoryObj } from '@storybook/react-vite'
import { QuizStatistics } from './quiz-statistics-preview'

const meta = { title: 'UI/Data/Charts', component: QuizStatistics, parameters: { controls: { disable: true } } } satisfies Meta<typeof QuizStatistics>
export default meta
export const Default: StoryObj<typeof meta> = { name: 'NiVoca 퀴즈 통계' }
