import type { ReactNode } from 'react'
import type { Locale } from '../../../lib/locale'

import type { WordDetailState } from './word-types'
export type { WordDetailEntry, WordDetailExample, WordDetailKanji, WordDetailState } from './word-types'

export interface WordDetailProps {
  locale: Locale
  state: WordDetailState
  onBack: () => void
  headerActions?: ReactNode
}
