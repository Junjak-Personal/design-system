export type QuizChoice = { term: string; reading: string; meaning: string }

export type ClozeQuestion = {
  id: string
  before: string
  after: string
  reading: string
  meaning: string
  choices: readonly [QuizChoice, QuizChoice, QuizChoice]
  correctIndex: 0 | 1 | 2
}

export type QuizRating = 'again' | 'good' | 'easy'

export type DailyQuizState =
  | { kind: 'loading' }
  | { kind: 'error'; onRetry: () => void }
  | { kind: 'empty' }
  | { kind: 'question'; question: ClozeQuestion; position: number; total: number; onRate: (rating: QuizRating) => void }
  | { kind: 'complete'; counts: Record<QuizRating, number>; onRestart: () => void }
