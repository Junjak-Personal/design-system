import { useId, useState } from 'react'
import { Icon } from '@iconify/react'
import back from '@iconify-icons/material-symbols/arrow-back'
import previous from '@iconify-icons/material-symbols/chevron-left'
import next from '@iconify-icons/material-symbols/chevron-right'
import show from '@iconify-icons/material-symbols/visibility-outline'
import hide from '@iconify-icons/material-symbols/visibility-off-outline'
import { DetailSection } from '../../../components/detail'
import { AppHeader, ActionBar } from '../../../components/layout/app-shell'
import { AdaptiveDialog } from '../../../components/layout/adaptive-dialog'
import { FeedbackState } from '../../../components/layout/feedback-state'
import { Button } from '../../../components/ui/button'
import { Tooltip } from '../../../components/ui/tooltip'
import type { Locale } from '../../../locale'
import { labels } from './copy'
import type { WordDetailEntry, WordDetailExample, WordDetailProps, WordDetailState } from './types'

function Examples({ items, group }: { items: readonly WordDetailExample[]; group: 'example' | 'idiom' }) {
  return <div className="grid gap-2">{items.map((example, index) =>
    <details key={example.sentence} className="rounded-lg border border-border bg-secondary px-4">
      <summary lang="ja" data-testid={`word-detail-${group}-toggle-${index}`}
        className="cursor-pointer rounded-sm py-3 text-base font-medium marker:text-muted-foreground">{example.sentence}</summary>
      <div className="grid gap-1 pb-3">
        <p lang="ja" className="text-sm text-muted-foreground">{example.reading}</p>
        <p className="text-sm text-accent-foreground">{example.meaning}</p>
      </div>
    </details>)}</div>
}

function Headword({ word, locale }: { word: WordDetailEntry; locale: Locale }) {
  const text = labels[locale]
  const [character, setCharacter] = useState<string | null>(null)
  const kanji = word.kanji.find(item => item.character === character)
  return <>
    <h2 lang="ja" aria-label={word.term} data-testid="word-detail-term-value" className="break-words text-[2.625rem] leading-tight font-bold">
      {Array.from(word.term, (glyph, index) => {
        const entry = word.kanji.find(item => item.character === glyph)
        return entry ? <button type="button" key={index} aria-label={`${text.kanji} · ${glyph}`} aria-haspopup="dialog"
          data-testid={`word-detail-kanji-open-${index}`} className="cursor-pointer border-b-2 border-dotted border-muted-foreground hover:text-accent-foreground"
          onClick={() => setCharacter(glyph)}>{glyph}</button> : glyph
      })}
    </h2>
    <AdaptiveDialog open={!!kanji} onOpenChange={open => { if (!open) setCharacter(null) }} title={text.kanji} closeLabel={text.close}>
      {kanji && <div className="grid gap-4">
        <div className="flex items-center gap-4"><span lang="ja" className="text-5xl font-bold">{kanji.character}</span><p>{kanji.meaning}</p></div>
        <dl className="grid grid-cols-3 gap-3 border-t pt-4">
          <div><dt className="text-xs text-muted-foreground">{text.strokes}</dt><dd>{kanji.strokes}</dd></div>
          <div><dt className="text-xs text-muted-foreground">{text.on}</dt><dd lang="ja">{kanji.onReading}</dd></div>
          <div><dt className="text-xs text-muted-foreground">{text.kun}</dt><dd lang="ja">{kanji.kunReading}</dd></div>
        </dl>
      </div>}
    </AdaptiveDialog>
  </>
}

function WordHero({ locale, state, revealed, onToggle }: {
  locale: Locale
  state: Extract<WordDetailState, {kind: 'ready'}>
  revealed: boolean
  onToggle: () => void
}) {
  const text = labels[locale]
  const { word } = state
  const detailsId = useId()
  const toggleLabel = revealed ? text.hide : text.show
  return <div className="relative grid min-h-48 place-items-center rounded-lg bg-secondary px-14 pt-14 pb-8 text-center">
    <span className="absolute end-2 top-2">
      <Tooltip content={toggleLabel}>
        <Button variant="ghost" size="icon-sm" aria-expanded={revealed} aria-controls={detailsId} aria-label={toggleLabel}
          data-testid="word-detail-info-toggle" onClick={onToggle}>
          <Icon icon={revealed ? hide : show} aria-hidden="true" />
        </Button>
      </Tooltip>
    </span>
    <div className="absolute start-2 top-1/2 -translate-y-1/2"><Tooltip content={text.prev}>
      <Button variant="ghost" size="icon-sm" aria-label={text.prev} disabled={!state.onPrevious}
        data-testid="word-detail-previous-open" onClick={state.onPrevious}><Icon icon={previous} aria-hidden="true" /></Button>
    </Tooltip></div>
    <div id={detailsId} className="grid min-w-0 justify-items-center gap-1">
      <p lang="ja" className="text-sm text-muted-foreground">{revealed ? word.reading : <span aria-hidden="true">•••</span>}</p>
      <Headword key={word.id} word={word} locale={locale} />
      <p className="text-base font-medium text-accent-foreground">{revealed ? word.meaning : <span aria-hidden="true">•••</span>}</p>
    </div>
    <div className="absolute end-2 top-1/2 -translate-y-1/2"><Tooltip content={text.next}>
      <Button variant="ghost" size="icon-sm" aria-label={text.next} disabled={!state.onNext}
        data-testid="word-detail-next-open" onClick={state.onNext}><Icon icon={next} aria-hidden="true" /></Button>
    </Tooltip></div>
  </div>
}

export function WordDetail({ locale, state, onBack, headerActions }: WordDetailProps) {
  const text = labels[locale]
  const [revealed, setRevealed] = useState(true)
  const heading = <AppHeader title={text.title} actions={headerActions} leading={
    <Tooltip content={text.back}><Button variant="ghost" size="icon-touch" aria-label={text.back} onClick={onBack}
      data-testid="word-detail-list-open"><Icon icon={back} className="rtl:rotate-180" aria-hidden="true" /></Button></Tooltip>
  } />
  if (state.kind !== 'ready') return <article lang={locale} className="mx-auto max-w-2xl rounded-xl border bg-card">
    {heading}
    <div className="p-5">{state.kind === 'error'
      ? <FeedbackState kind="error" title={text.error} retryLabel={text.retry} onRetry={state.onRetry} />
      : <FeedbackState kind={state.kind} title={text[state.kind]} />}</div>
  </article>

  const { word } = state
  return <article lang={locale} className="mx-auto w-full max-w-2xl wrap-anywhere rounded-xl border border-border bg-card text-card-foreground">
    {heading}
    <div className="px-4 pt-4 sm:px-6">
      <WordHero locale={locale} state={state} revealed={revealed} onToggle={() => setRevealed(!revealed)} />
      <dl aria-label={text.metadata} className="mt-5 grid grid-cols-3 gap-3 border-t border-border py-5">
        {[[text.level, word.level ?? text.unclassified], [text.source, word.source.kind === 'owned' ? text.owned : text.subscribed], [text.created, word.createdOn]].map(([term, value]) =>
          <div key={term} className="min-w-0"><dt className="mb-2 text-xs font-semibold text-muted-foreground">{term}</dt><dd className="break-words text-sm font-medium">{value}</dd></div>)}
      </dl>
      <DetailSection title={text.study}>
        <dl className="grid grid-cols-2 gap-3">
          {[[text.reviews, word.reviewCount], [text.nextReview, word.nextReview]].map(([term, value]) =>
            <div key={term} className="rounded-lg bg-secondary px-4 py-3"><dt className="text-xs font-medium text-muted-foreground">{term}</dt>
              <dd className="mt-1 text-base font-semibold">{value}</dd></div>)}
        </dl>
      </DetailSection>
      <DetailSection title={text.tags}>
        {word.tags.length ? <div className="flex flex-wrap gap-2">{word.tags.map((tag, index) => <Button key={tag.id} size="sm" variant="secondary"
          data-testid={`word-detail-tag-open-${index}`} onClick={() => state.onOpenTag(tag.id)}>{tag.label}</Button>)}</div>
          : <p className="text-sm text-muted-foreground">{text.noTags}</p>}
      </DetailSection>
      {word.source.kind === 'owned' && <DetailSection title={text.books}>
        {word.source.books.length ? <div className="flex flex-wrap gap-2">{word.source.books.map((book, index) => <Button key={book.id} size="sm" variant="secondary"
          data-testid={`word-detail-book-open-${index}`} onClick={() => state.onOpenBook(book.id)}>{book.label}</Button>)}</div>
          : <p className="text-sm text-muted-foreground">{text.noBooks}</p>}
      </DetailSection>}
      <DetailSection title={text.examples}>
        {word.examples.length ? <Examples key={word.id} items={word.examples} group="example" />
          : <p className="text-sm text-muted-foreground">{text.noExamples}</p>}
      </DetailSection>
      {!!word.idioms.length && <DetailSection title={text.idioms}><Examples key={word.id} items={word.idioms} group="idiom" /></DetailSection>}
    </div>
    {(state.onToggleMastered || state.onAddToBook) && <ActionBar
      secondary={state.onAddToBook && <Button variant="outline" data-testid="word-detail-book-add" onClick={state.onAddToBook}>{text.add}</Button>}
      primary={state.onToggleMastered && <Button data-testid="word-detail-mastery-toggle" onClick={state.onToggleMastered}>{word.mastered ? text.unmaster : text.master}</Button>} />}
  </article>
}
