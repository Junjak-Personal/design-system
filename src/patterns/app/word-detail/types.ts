import type { ReactNode } from 'react'
import type { Locale } from '../../../locale'

export interface WordDetailExample {
  readonly sentence: string
  readonly reading: string
  readonly meaning: string
}

export interface WordDetailKanji {
  readonly character: string
  readonly meaning: string
  readonly strokes: number
  readonly onReading: string
  readonly kunReading: string
}

type Link = { readonly id: string; readonly label: string }

export interface WordDetailEntry {
  readonly id: string
  readonly term: string
  readonly reading: string
  readonly meaning: string
  readonly level: string | null
  readonly createdOn: string
  readonly reviewCount: number
  readonly nextReview: string
  readonly mastered: boolean
  readonly tags: readonly Link[]
  readonly source: { readonly kind: 'owned'; readonly books: readonly Link[] } | { readonly kind: 'subscribed' }
  readonly examples: readonly WordDetailExample[]
  readonly idioms: readonly WordDetailExample[]
  readonly kanji: readonly WordDetailKanji[]
}

export type WordDetailState =
  | { kind: 'loading' | 'empty' }
  | { kind: 'error'; onRetry: () => void }
  | {
      kind: 'ready'
      word: WordDetailEntry
      onPrevious?: () => void
      onNext?: () => void
      onOpenTag: (id: string) => void
      onOpenBook: (id: string) => void
      onToggleMastered?: () => void
      onAddToBook?: () => void
    }

export interface WordDetailProps {
  locale: Locale
  state: WordDetailState
  onBack: () => void
  headerActions?: ReactNode
}
