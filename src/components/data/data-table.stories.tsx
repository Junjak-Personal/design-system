import { useMemo, useState } from 'react'
import { expect, fireEvent, within } from 'storybook/test'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { SearchField } from '../forms/search-field'
import { Badge } from '../ui/badge'
import { useLocale } from '../../locale'
import { DataTable } from './data-table'
import type { DataColumn } from './table-model'

const titles = [
  { id: 'atlas', name: 'Atlas', formats: 2, pages: 84 }, { id: 'sand', name: 'Sand', formats: 1, pages: 140 },
  { id: 'tide', name: 'Tide', formats: 3, pages: 36 }, { id: 'echo', name: 'Echo', formats: 2, pages: 108 },
  { id: 'fern', name: 'Fern', formats: 1, pages: 24 }, { id: 'mesa', name: 'Mesa', formats: 2, pages: 72 },
  { id: 'pine', name: 'Pine', formats: 1, pages: 60 },
]
const words = {
  ko: { title: '출판 목록', name: '제목', pages: '쪽 수', formats: '판형 수', search: '제목 검색', clear: '검색 초기화', submit: '검색', error: '출판 목록을 불러오지 못했습니다.' },
  en: { title: 'Editions', name: 'Title', pages: 'Pages', formats: 'Formats', search: 'Search titles', clear: 'Clear search', submit: 'Search', error: 'The editions could not be loaded.' },
  ja: { title: '出版一覧', name: 'タイトル', pages: 'ページ数', formats: '版型の数', search: 'タイトル検索', clear: '検索をクリア', submit: '検索', error: '出版一覧を読み込めませんでした。' },
}
function EditionTable({ start = 'ready', richCells = false }: { start?: 'ready' | 'loading' | 'empty' | 'error'; richCells?: boolean }) {
  const copy = words[useLocale()]
  const [phase, setPhase] = useState(start)
  const [searchInput, setSearchInput] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(3)
  const columns = useMemo<DataColumn<(typeof titles)[number]>[]>(() => [
    { id: 'name', heading: copy.name, accessor: row => row.name, sortable: true, render: richCells ? row => <strong>{row.name}</strong> : undefined },
    { id: 'pages', heading: copy.pages, accessor: row => row.pages, align: 'end', sortable: true },
    { id: 'formats', heading: copy.formats, accessor: row => row.formats, align: 'end', render: richCells ? row => <Badge>{row.formats}</Badge> : undefined },
  ], [copy, richCells])
  const rows = useMemo(() => phase === 'empty' ? [] : titles.filter(row => row.name.toLowerCase().includes(appliedQuery.toLowerCase())), [phase, appliedQuery])
  return <section className="mx-auto grid w-full max-w-3xl gap-5 p-4 sm:p-6">
    <h1 className="text-2xl font-bold tracking-tight">{copy.title}</h1>
    <SearchField name="editions" label={copy.search} submitLabel={copy.submit} clearLabel={copy.clear} searchInput={searchInput} appliedQuery={appliedQuery}
      onSearchInputChange={setSearchInput} onSearch={query => { setAppliedQuery(query); setPage(1) }} />
    <DataTable caption={copy.title} columns={columns} getRowKey={row => row.id}
      state={phase === 'loading' ? { kind: 'loading' } : phase === 'error' ? { kind: 'error', message: copy.error, onRetry: () => setPhase('ready') } : { kind: 'ready', rows }}
      pagination={{ page, pageSize: size, pageSizes: [3, 5, 10], onChange: (nextPage, nextSize) => { setPage(nextPage); setSize(nextSize) } }} />
  </section>
}
const meta = { title: 'UI/Data/Data Table', component: EditionTable } satisfies Meta<typeof EditionTable>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const CustomCells: Story = { args: { richCells: true } }
export const Loading: Story = { args: { start: 'loading' } }
export const Empty: Story = { args: { start: 'empty' } }
export const Error: Story = { args: { start: 'error' } }
export const SortAndFilter: Story = {
  tags: ['verification'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByTestId('table-view-toggle'))
    await userEvent.click(canvas.getByTestId('pagination-page-next'))
    await expect(canvas.getByText('Echo')).toBeVisible()
    const sort = canvas.getByTestId('table-column-sort-pages')
    await userEvent.click(sort)
    await expect(sort.closest('th')).toHaveAttribute('aria-sort', 'ascending')
    await expect(within(canvas.getAllByRole('row')[1]).getByText('Fern')).toBeVisible()
    await userEvent.click(sort)
    await expect(within(canvas.getAllByRole('row')[1]).getByText('Sand')).toBeVisible()
    const input = canvas.getByTestId('search-editions-input')
    await fireEvent.input(input, { target: { value: 'Atlas' } })
    await expect(canvas.getByText('Sand')).toBeVisible()
    await userEvent.click(canvas.getByTestId('search-editions-submit'))
    await expect(canvas.getAllByRole('row')).toHaveLength(2)
    await expect(canvas.getByText('Atlas')).toBeVisible()
    await userEvent.click(canvas.getByTestId('search-editions-reset'))
    await userEvent.selectOptions(canvas.getByTestId('pagination-size-select'), '5')
    await expect(canvas.getAllByRole('row')).toHaveLength(6)
  },
}
