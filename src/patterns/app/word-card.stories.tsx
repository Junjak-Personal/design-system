import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { WordCard, type WordCardProps } from './word-card'

function WordCardExample({ showReading, showMeaning }: Pick<WordCardProps, 'showReading' | 'showMeaning'>) {
  const locale = useLocale()
  return (
    <div className="mx-auto w-full max-w-sm">
      <WordCard locale={locale} term="木漏れ日" reading="こもれび"
        meaning={{ ko: '나뭇잎 사이로 비치는 햇살', en: 'Sunlight filtering through leaves', ja: '木々の葉の間から差す光' }[locale]}
        showReading={showReading} showMeaning={showMeaning} />
    </div>
  )
}

const meta = {
  title: 'Examples/App/Word Card',
  component: WordCardExample,
  args: { showReading: false, showMeaning: false },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof WordCardExample>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const ReadingAndMeaning: Story = { args: { showReading: true, showMeaning: true } }
