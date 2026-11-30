import { useId, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import add from '@iconify-icons/material-symbols/add'
import check from '@iconify-icons/material-symbols/check'
import close from '@iconify-icons/material-symbols/close'
import search from '@iconify-icons/material-symbols/search'
import { Button } from '../../components/ui/button'
import { Tooltip } from '../../components/ui/tooltip'
import type { Locale } from '../../locale'
import { desktopCopy } from './copy'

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

interface OcrTextEditorProps {
  locale: Locale
  value: string
  onChange: (text: string) => void
  onApply: () => void
  onClear: () => void
}

export function OcrTextEditor({ locale, value, onChange, onApply, onClear }: OcrTextEditorProps) {
  const id = useId()
  const copy = desktopCopy[locale]
  return (
    <form className="grid gap-2" onSubmit={(event) => { event.preventDefault(); onApply() }}>
      <fieldset className="min-w-0 rounded-lg border border-input px-3 pb-2 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/35">
        <legend className="px-1 text-xs text-muted-foreground">
          <label htmlFor={id}>{copy.editor}</label>
        </legend>
        <textarea
          id={id} lang="ja" rows={2} maxLength={5000} value={value}
          onChange={(event) => onChange(event.target.value)}
          className="block w-full resize-y bg-transparent leading-relaxed outline-none"
          data-testid="desktop-source-input"
        />
      </fieldset>
      <span className="text-right text-xs tabular-nums text-muted-foreground">{value.length}/5000</span>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" type="button" onClick={onClear} data-testid="desktop-source-clear">
          {copy.clear}
        </Button>
        <Button variant="outline" type="submit" disabled={!value.trim()} data-testid="desktop-source-apply">
          <Icon icon={search} aria-hidden="true" />{copy.search}
        </Button>
      </div>
    </form>
  )
}

interface OcrWordListProps {
  locale: Locale
  results: OcrResults
  onAdd: (word: OcrWordRow) => void
}

export function OcrWordList({ locale, results, onAdd }: OcrWordListProps) {
  const title = useId()
  const copy = desktopCopy[locale]
  return (
    <section aria-labelledby={title}>
      <header className="flex items-baseline justify-between gap-3">
        <h3 id={title} className="text-base font-semibold">{copy.words}</h3>
        {results.status === 'ready' && (
          <span role="status" className="text-sm text-muted-foreground">{copy.count(results.words.length)}</span>
        )}
      </header>
      {results.status === 'loading' && (
        <div role="status" className="mt-2 grid gap-2 text-sm text-muted-foreground">
          {copy.loading}
          <div aria-hidden="true" className="h-10 rounded-md bg-muted motion-safe:animate-pulse" />
          <div aria-hidden="true" className="h-10 rounded-md bg-muted motion-safe:animate-pulse" />
        </div>
      )}
      {results.status === 'error' && (
        <div className="flex flex-wrap items-center justify-between gap-3 py-5">
          <p role="alert" className="text-sm text-muted-foreground">{copy.error}</p>
          <Button type="button" variant="outline" onClick={results.onRetry} data-testid="desktop-results-retry">
            {copy.retry}
          </Button>
        </div>
      )}
      {results.status === 'ready' && (results.words.length === 0
        ? <p role="status" className="py-6 text-sm text-muted-foreground">{copy.empty}</p>
        : <ul className="mt-2 list-none p-0">
            {results.words.map((word, index) => (
              <li key={word.id} className="flex items-center justify-between gap-3 border-b border-border py-3">
                <div className="min-w-0 break-words">
                  <strong lang="ja" className="block font-semibold">{word.term}</strong>
                  {word.reading && word.reading !== word.term && (
                    <span lang="ja" className="block text-xs text-muted-foreground">{word.reading}</span>
                  )}
                  <span className="block text-sm text-muted-foreground">{word.meaning}</span>
                </div>
                <Button
                  type="button" variant="outline" onClick={() => onAdd(word)}
                  aria-label={`${word.term} · ${word.saved ? copy.added : copy.add}`}
                  data-testid={`desktop-word-add-${index}`}
                >
                  <Icon icon={word.saved ? check : add} aria-hidden="true" />
                  {word.saved ? copy.added : copy.add}
                </Button>
              </li>
            ))}
          </ul>
      )}
    </section>
  )
}

interface OcrResultOverlayProps extends OcrWordListProps {
  source: string
  onHide: () => void
  footer?: ReactNode
}

export function OcrResultOverlay({ source, onHide, footer, ...list }: OcrResultOverlayProps) {
  const title = useId()
  const copy = desktopCopy[list.locale]
  return (
    <section aria-labelledby={title} className="grid w-full max-w-[40rem] gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-md">
      <header className="flex items-center justify-between gap-3">
        <h2 id={title} className="font-semibold">{copy.title}</h2>
        <Tooltip content={copy.hide}>
          <Button variant="outline" size="icon" type="button" onClick={onHide}
            aria-label={copy.hide} data-testid="desktop-overlay-hide">
            <Icon icon={close} aria-hidden="true" />
          </Button>
        </Tooltip>
      </header>
      <p className="text-sm text-muted-foreground">{copy.hint}</p>
      <details className="rounded-md border border-border px-3 py-2">
        <summary className="cursor-pointer text-sm focus-visible:outline-ring" data-testid="desktop-original-toggle">
          {copy.source}
        </summary>
        <p lang="ja" className="mt-2 whitespace-pre-line break-words">{source}</p>
      </details>
      <OcrWordList {...list} />
      {footer && <div className="flex justify-end">{footer}</div>}
    </section>
  )
}
