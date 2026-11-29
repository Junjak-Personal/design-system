import { useState } from 'react'
import { Icon } from '@iconify/react'
import flame from '@iconify-icons/material-symbols/local-fire-department-outline'
import check from '@iconify-icons/material-symbols/check-circle-outline'
import cross from '@iconify-icons/material-symbols/cancel-outline'
import { Button } from '../../components/ui/button'
import type { Locale } from '../../locale'
import { copy } from './copy'
import type { WordCardProps } from './word-card'
import styles from './quiz.module.css'

export type QuizChoice = Pick<WordCardProps, 'term' | 'reading' | 'meaning'>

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

export function ClozeQuizCard({ question, locale, onRate }: {
  question: ClozeQuestion
  locale: Locale
  onRate: (rating: QuizRating) => void
}) {
  // Reset the answer when consumers advance to another question.
  return <QuestionBody key={question.id} question={question} locale={locale} onRate={onRate} />
}

function QuestionBody({ question, locale, onRate }: Parameters<typeof ClozeQuizCard>[0]) {
  const [selected, setSelected] = useState<number | null>(null)
  const revealed = selected !== null
  const correct = selected === question.correctIndex
  const labels = copy[locale]

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1 px-5 pt-6 pb-8 text-center">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground">{labels.blank}</p>
        <p lang="ja" className="mt-5 text-xl leading-relaxed font-semibold">
          {question.before}
          <span className={styles.blank} data-revealed={revealed}>
            {revealed ? question.choices[question.correctIndex].term : <span className="sr-only">{labels.blankLabel}</span>}
          </span>
          {question.after}
        </p>
        <div role="status">
          {revealed && (
            <div className="mt-5 space-y-1 text-sm">
              <span className="sr-only">{correct ? labels.correct : labels.incorrect}</span>
              <p lang="ja" className="text-muted-foreground">{question.reading}</p>
              <p>{question.meaning}</p>
            </div>
          )}
        </div>
      </div>
      <div className="grid gap-3 px-5 pb-6">
        {question.choices.map((choice, index) => {
          const verdict = !revealed ? 'open' : index === question.correctIndex ? 'correct' : index === selected ? 'incorrect' : 'other'
          return (
            <Button type="button" variant="outline" key={choice.term}
              disabled={revealed} data-testid={`daily-quiz-choice-select-${index}`}
              className={styles.choice} data-verdict={verdict} onClick={() => setSelected(index)}>
              <span className="min-w-0">
                <span lang="ja" className="block text-base font-semibold">{choice.term}</span>
                {revealed && <span className="mt-1 block text-xs font-normal text-muted-foreground"><span lang="ja">{choice.reading}</span> · {choice.meaning}</span>}
              </span>
              {(verdict === 'correct' || verdict === 'incorrect') && (
                <Icon icon={verdict === 'correct' ? check : cross} aria-label={labels[verdict]} role="img" />
              )}
            </Button>
          )
        })}
      </div>
      {revealed && (
        <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
          {correct && <Button type="button" variant="outline" className="min-h-11 flex-1" data-testid="daily-quiz-easy-submit" onClick={() => onRate('easy')}>{labels.easy}</Button>}
          <Button type="button" className="min-h-11 flex-1" data-testid="daily-quiz-next-submit" onClick={() => onRate(correct ? 'good' : 'again')}>{labels.next}</Button>
        </div>
      )}
    </div>
  )
}

export function DailyQuiz({ locale, state, streakDays = 0 }: {
  locale: Locale
  state: DailyQuizState
  streakDays?: number
}) {
  const labels = copy[locale]
  return (
    <section lang={locale} aria-label={labels.quiz} className="mx-auto flex min-h-[34rem] w-full max-w-[27rem] flex-col overflow-hidden rounded-2xl border border-border bg-background text-foreground">
      <header className="flex min-h-[4.5rem] items-center gap-2 px-5 py-3">
        <h2 className="me-auto text-2xl font-bold tracking-tight">{labels.quiz}</h2>
        {streakDays > 0 && (
          <span className={styles.streak} title={labels.streak}>
            <Icon icon={flame} aria-hidden="true" /><span className="sr-only">{labels.streak} </span>{streakDays}
          </span>
        )}
        {state.kind === 'question' && <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground tabular-nums">{state.position} / {state.total}</span>}
      </header>
      {state.kind === 'question' ? (
        <>
          <progress className={styles.progress} aria-label={labels.progress} value={state.position} max={state.total} />
          <ClozeQuizCard question={state.question} locale={locale} onRate={state.onRate} />
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-5 border-t border-border p-6 text-center">
          {state.kind === 'loading' && <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-muted border-t-primary motion-reduce:animate-none" />{labels.loading}</p>}
          {state.kind === 'error' && <><p role="alert">{labels.error}</p><Button type="button" variant="outline" data-testid="daily-quiz-load-retry" onClick={state.onRetry}>{labels.retry}</Button></>}
          {state.kind === 'empty' && <p role="status">{labels.empty}</p>}
          {state.kind === 'complete' && (
            <>
              <Icon icon={check} aria-hidden="true" className="size-9 text-muted-foreground" />
              <h3 className="text-xl font-semibold" role="status">{labels.complete}</h3>
              <dl className="flex divide-x divide-border rounded-xl border border-border py-3">
                {(['again', 'good', 'easy'] as const).map(rating => (
                  <div key={rating} className="min-w-18 px-3"><dt className="text-xs text-muted-foreground">{labels[rating]}</dt><dd className="mt-1 text-xl font-semibold tabular-nums">{state.counts[rating]}</dd></div>
                ))}
              </dl>
              <Button type="button" variant="outline" data-testid="daily-quiz-session-restart" onClick={state.onRestart}>{labels.restart}</Button>
            </>
          )}
        </div>
      )}
    </section>
  )
}
