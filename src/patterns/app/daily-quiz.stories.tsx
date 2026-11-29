import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale, type Locale } from '../../locale'
import { DailyQuiz, type ClozeQuestion, type QuizRating } from './daily-quiz'

function questions(locale: Locale): ClozeQuestion[] {
  return [
    {
      id: 'library', before: '', after: 'は駅の近くにあります。',
      reading: 'としょかんはえきのちかくにあります。',
      meaning: { ko: '도서관은 역 근처에 있어요.', en: 'The library is near the station.', ja: '図書館は駅のそばにあります。' }[locale],
      correctIndex: 1,
      choices: [
        { term: '切手', reading: 'きって', meaning: { ko: '우표', en: 'postage stamp', ja: '郵便物に貼るもの' }[locale] },
        { term: '図書館', reading: 'としょかん', meaning: { ko: '도서관', en: 'library', ja: '本を借りる施設' }[locale] },
        { term: '水色', reading: 'みずいろ', meaning: { ko: '하늘색', en: 'light blue', ja: '薄い青色' }[locale] },
      ],
    },
    {
      id: 'umbrella', before: '雨なので、', after: 'を持っていきます。',
      reading: 'あめなので、かさをもっていきます。',
      meaning: { ko: '비가 와서 우산을 가져가요.', en: 'It’s raining, so I’m taking an umbrella.', ja: '雨が降っているから、傘を持って出かけます。' }[locale],
      correctIndex: 0,
      choices: [
        { term: '傘', reading: 'かさ', meaning: { ko: '우산', en: 'umbrella', ja: '雨をよける道具' }[locale] },
        { term: '夜空', reading: 'よぞら', meaning: { ko: '밤하늘', en: 'night sky', ja: '夜の空' }[locale] },
        { term: '季節', reading: 'きせつ', meaning: { ko: '계절', en: 'season', ja: '時期' }[locale] },
      ],
    },
  ]
}

type InitialState = 'question' | 'loading' | 'error' | 'empty'

function QuizExample({ initialState = 'question' }: { initialState?: InitialState }) {
  const locale = useLocale()
  const [status, setStatus] = useState(initialState)
  const [ratings, setRatings] = useState<QuizRating[]>([])
  const deck = questions(locale)
  const question = deck[ratings.length]

  if (status === 'loading' || status === 'empty') {
    return <DailyQuiz locale={locale} state={{ kind: status }} />
  }
  if (status === 'error') {
    return <DailyQuiz locale={locale} state={{ kind: 'error', onRetry: () => setStatus('question') }} />
  }
  if (!question) {
    const counts = { again: 0, good: 0, easy: 0 }
    for (const rating of ratings) counts[rating] += 1
    return <DailyQuiz locale={locale} streakDays={7} state={{ kind: 'complete', counts, onRestart: () => setRatings([]) }} />
  }
  return <DailyQuiz locale={locale} streakDays={7} state={{
    kind: 'question', question, position: ratings.length + 1, total: deck.length,
    onRate: rating => setRatings(previous => [...previous, rating]),
  }} />
}

const meta = {
  title: 'Examples/App/Daily Quiz',
  component: QuizExample,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof QuizExample>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Loading: Story = { args: { initialState: 'loading' } }
export const Empty: Story = { args: { initialState: 'empty' } }
export const Error: Story = { args: { initialState: 'error' } }
