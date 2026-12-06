import { useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent } from 'storybook/test'
import star from '@iconify-icons/material-symbols/star-outline-rounded'
import clock from '@iconify-icons/material-symbols/schedule-rounded'
import { useLocale } from '../../locale'
import { FeedbackState } from '../layout/feedback-state'
import { FilterChip } from './filter-chip'
import { SearchField } from './search-field'

const text = {
  ko: { search: '단어장 검색', submit: '검색', placeholder: '단어나 읽는 법으로 검색', clear: '검색어 지우기', filters: '학습 필터', starred: '즐겨찾기', review: '복습 예정',
    emptyFilters: '조건을 모두 만족하는 단어가 없어요', hint: '검색어를 유지하고 학습 필터를 해제할 수 있어요.',
    reset: '필터 해제', emptyQuery: '검색어와 일치하는 단어가 없어요', count: (n: number) => '단어 ' + n + '개' },
  en: { search: 'Search vocabulary', submit: 'Search', placeholder: 'Search by word or reading', clear: 'Clear search', filters: 'Study filters', starred: 'Starred', review: 'Due for review',
    emptyFilters: 'No words match all filters', hint: 'Clear the study filters to keep searching for the same term.',
    reset: 'Clear filters', emptyQuery: 'No words match your search', count: (n: number) => n === 1 ? '1 word' : n + ' words' },
  ja: { search: '単語帳を検索', submit: '検索', placeholder: '単語・読み方で検索', clear: '検索語を消去', filters: '学習フィルター', starred: 'お気に入り', review: '復習予定',
    emptyFilters: 'すべての条件を満たす単語はありません', hint: '検索語を残したまま学習フィルターを解除できます。',
    reset: 'フィルターを解除', emptyQuery: '検索語に一致する単語はありません', count: (n: number) => '単語 ' + n + ' 件' },
}
const words = [
  { word: '散歩', reading: 'さんぽ', meaning: { ko: '산책', en: 'Walk', ja: '散策' }, starred: true, review: false },
  { word: '散文', reading: 'さんぶん', meaning: { ko: '산문', en: 'Prose', ja: '韻文ではない文章' }, starred: false, review: true },
  { word: '朝日', reading: 'あさひ', meaning: { ko: '아침 해', en: 'Morning sun', ja: '朝の太陽' }, starred: false, review: false },
]

function VocabularyFilters() {
  const locale = useLocale()
  const copy = text[locale]
  const [searchInput, setSearchInput] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [starred, setStarred] = useState(false)
  const [review, setReview] = useState(false)
  const firstChip = useRef<HTMLButtonElement>(null)
  const matches = words.filter(item => item.word.includes(appliedQuery) || item.reading.includes(appliedQuery))
  const visible = matches.filter(item => (!starred || item.starred) && (!review || item.review))
  return <div className="mx-auto w-full max-w-xl rounded-xl border bg-card text-card-foreground">
    <div className="grid gap-4 px-4 pt-5 pb-4 sm:px-6 sm:pt-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight">{copy.search}</h2>
        <span role="status" className="shrink-0 text-sm text-muted-foreground tabular-nums">{copy.count(visible.length)}</span>
      </div>
      <SearchField name="word" label={copy.search} hideLabel placeholder={copy.placeholder} submitLabel={copy.submit} clearLabel={copy.clear}
        searchInput={searchInput} appliedQuery={appliedQuery} onSearchInputChange={setSearchInput} onSearch={setAppliedQuery} />
      <fieldset className="min-w-0">
        <legend className="sr-only">{copy.filters}</legend>
        <div className="flex flex-wrap gap-2">
          <FilterChip ref={firstChip} icon={star} data-testid="vocabulary-starred-toggle" label={copy.starred} selected={starred} onSelectedChange={setStarred} />
          <FilterChip icon={clock} data-testid="vocabulary-review-toggle" label={copy.review} selected={review} onSelectedChange={setReview} />
        </div>
      </fieldset>
    </div>
    <div className="border-t px-4 py-1 sm:px-6">
    {visible.length ? <ul className="divide-y">{visible.map(item =>
      <li key={item.word} className="flex items-center justify-between gap-4 py-3.5">
        <div lang="ja" className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <strong className="text-xl font-semibold">{item.word}</strong>
          <span className="text-sm text-muted-foreground">{item.reading}</span>
        </div>
        <span className="text-end text-sm">{item.meaning[locale]}</span>
      </li>)}</ul> : matches.length ? <FeedbackState kind="empty" title={copy.emptyFilters} description={copy.hint}
      action={{ label: copy.reset, onClick: () => { setStarred(false); setReview(false); firstChip.current?.focus() } }} />
      : <FeedbackState kind="empty" title={copy.emptyQuery} />}
    </div>
  </div>
}

const meta = { title: 'UI/Form/Filter Chip', component: FilterChip, tags: ['autodocs'],
  render: () => <VocabularyFilters />, parameters: { controls: { disable: true } },
} satisfies Meta<typeof FilterChip>
export default meta
export const Default: StoryObj = { name: '단어장 필터' }
export const RecoverResults: StoryObj = {
  tags: ['verification'],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByTestId('search-word-input')
    await expect(canvas.queryByTestId('search-word-reset')).toBeNull()
    await fireEvent.input(input, { target: { value: '散' } })
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
    await userEvent.click(canvas.getByTestId('search-word-submit'))
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
    const starred = canvas.getByTestId('vocabulary-starred-toggle')
    await userEvent.click(starred)
    await expect(starred).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.getAllByRole('listitem')).toHaveLength(1)
    await userEvent.click(canvas.getByTestId('vocabulary-review-toggle'))
    await userEvent.click(canvas.getByTestId('feedback-empty-recover'))
    await expect(starred).toHaveFocus()
    await expect(input).toHaveValue('散')
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
    await fireEvent.input(input, { target: { value: '' } })
    await userEvent.click(canvas.getByTestId('search-word-reset'))
    await expect(input).toHaveFocus()
    await expect(canvas.queryByTestId('search-word-reset')).toBeNull()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
  },
}
