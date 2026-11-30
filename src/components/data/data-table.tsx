import { useEffect, useId, useMemo, useState, type Key } from 'react'
import type { ListTableSimple } from '@visactor/vtable'
import { VTableGrid } from './vtable-grid'
import { Icon } from '@iconify/react'
import arrows from '@iconify-icons/material-symbols/unfold-more'
import up from '@iconify-icons/material-symbols/arrow-upward'
import down from '@iconify-icons/material-symbols/arrow-downward'
import { Button } from '../ui/button'
import { FeedbackState } from '../layout/feedback-state'
import { useLocale } from '../../locale'
import { dataLabels } from './copy'
import { Pagination, type PaginationOptions } from './pagination'
import { pageRange, sortRows, type DataColumn, type TableSort } from './table-model'

export type DataTableState<Row> =
  | { kind: 'loading' }
  | { kind: 'error'; message: string; onRetry: () => void }
  | { kind: 'ready'; rows: readonly Row[] }

export function DataTable<Row>({ caption, columns, state, getRowKey, pagination, emptyMessage }: {
  caption: string
  columns: readonly DataColumn<Row>[]
  state: DataTableState<Row>
  getRowKey: (row: Row) => Key
  pagination?: PaginationOptions
  emptyMessage?: string
}) {
  const locale = useLocale()
  const copy = dataLabels[locale]
  const captionId = useId()
  const [sort, setSort] = useState<TableSort | null>(null)
  const source = state.kind === 'ready' ? state.rows : null
  const rows = useMemo(() => source ? sortRows(source, columns, sort, locale) : [], [source, columns, sort, locale])
  const range = pagination && pageRange(rows.length, pagination.page, pagination.pageSize)
  const start = range?.start ?? 0
  const end = range?.end ?? rows.length
  const visible = useMemo(() => rows.slice(start, end), [rows, start, end])
  const canUseGrid = visible.length > 0 && columns.length > 0 && columns.every(column => !column.render && column.accessor)
  const [Grid, setGrid] = useState<typeof ListTableSimple | null>(null)
  const [textView, setTextView] = useState(false)
  useEffect(() => {
    if (!canUseGrid || Grid) return
    let active = true
    void import('@visactor/vtable').then(({ ListTableSimple: Engine, registerMenu }) => {
      if (!active) return
      // The slim renderer constructs VTable's default menu handler on startup.
      registerMenu()
      setGrid(() => Engine)
    }).catch(() => { /* The HTML table stays available if the renderer cannot load. */ })
    return () => { active = false }
  }, [canUseGrid, Grid])
  const sortedColumn = columns.find(column => column.id === sort?.column && column.sortable)
  function changeSort(column: string) {
    setSort({ column, direction: sort?.column === column && sort.direction === 'ascending' ? 'descending' : 'ascending' })
    if (pagination && pagination.page !== 1) pagination.onChange(1, pagination.pageSize)
  }

  return <div className="min-w-0 max-w-full">
    {canUseGrid && Grid && <div className="mb-2 flex justify-end">
      <Button variant="outline" size="sm" data-testid="table-view-toggle" aria-pressed={textView} onClick={() => setTextView(current => !current)}>
        {copy.textView}
      </Button>
    </div>}
    {canUseGrid && Grid && !textView ? <VTableGrid caption={caption} Grid={Grid} columns={columns} rows={visible} sort={sort} onSort={changeSort} /> :
    <div role="region" tabIndex={0} aria-labelledby={captionId} className="max-w-full overflow-x-auto rounded-lg border bg-card">
      <table className="w-full min-w-max border-separate border-spacing-0 text-start text-sm text-card-foreground">
        <caption id={captionId} className="sr-only">{caption}</caption>
        <thead className="bg-muted"><tr>{columns.map(column => {
          const direction = sortedColumn?.id === column.id ? sort?.direction : undefined
          return <th key={column.id} scope="col" aria-sort={direction} className={'border-b px-3 py-2 font-semibold ' + (column.align === 'end' ? 'text-end' : 'text-start')}>
            {column.sortable ? <Button size="sm" variant="outline" disabled={state.kind !== 'ready'} data-testid={'table-column-sort-' + column.id}
              onClick={() => changeSort(column.id)}>{column.heading}<Icon icon={direction === 'ascending' ? up : direction === 'descending' ? down : arrows} aria-hidden="true" /></Button> : column.heading}
          </th>
        })}</tr></thead>
        <tbody>{visible.map(row => <tr key={getRowKey(row)} className="last:[&>td]:border-b-0">
          {columns.map(column => <td key={column.id} className={'border-b px-3 py-3 ' + (column.align === 'end' ? 'text-end tabular-nums' : 'text-start')}>
            {column.render ? column.render(row) : column.accessor?.(row)}
          </td>)}
        </tr>)}</tbody>
      </table>
    </div>}
    <p role="status" className="sr-only">{sortedColumn && sort && sortedColumn.heading + ' · ' + copy[sort.direction]}</p>
    {state.kind === 'loading' && <FeedbackState kind="loading" title={copy.loading} />}
    {state.kind === 'error' && <FeedbackState kind="error" title={state.message} retryLabel={copy.retry} onRetry={state.onRetry} />}
    {state.kind === 'ready' && !rows.length && <FeedbackState kind="empty" title={emptyMessage ?? copy.empty} />}
    {state.kind === 'ready' && pagination && <Pagination total={rows.length} {...pagination} />}
  </div>
}
