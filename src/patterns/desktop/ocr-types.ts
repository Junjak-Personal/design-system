/** Visible dictionary result; consumers supply the localized definition. */
export interface OcrWordRow {
  id: string
  term: string
  reading: string
  meaning: string
  saved: boolean
}

export type OcrResults =
  | { status: 'loading' }
  | { status: 'error'; onRetry: () => void }
  | { status: 'ready'; words: readonly OcrWordRow[] }
