import { useId, useState, type Key } from 'react'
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
  const rows = state.kind === 'ready' ? sortRows(state.rows, columns, sort, locale) : []
  const range = pagination && pageRange(rows.length, pagination.page, pagination.pageSize)
  const visible = range ? rows.slice(range.start, range.end) : rows
  const sortedColumn = columns.find(column => column.id === sort?.column && column.sortable)
  function changeSort(column: string) {
    setSort({ column, direction: sort?.column === column && sort.direction === 'ascending' ? 'descending' : 'ascending' })
    if (pagination && pagination.page !== 1) pagination.onChange(1, pagination.pageSize)
  }

  return <div className="min-w-0 max-w-full">
    <div role="region" tabIndex={0} aria-labelledby={captionId} className="max-w-full overflow-x-auto rounded-lg border bg-card">
      <table className="w-full min-w-max border-separate border-spacing-0 text-start text-sm text-card-foreground">
        <caption id={captionId} className="sr-only">{caption}</caption>
        <thead className="bg-secondary"><tr>{columns.map(column => {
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
    </div>
    <p role="status" className="sr-only">{sortedColumn && sort && sortedColumn.heading + ' · ' + copy[sort.direction]}</p>
    {state.kind === 'loading' && <FeedbackState kind="loading" title={copy.loading} />}
    {state.kind === 'error' && <FeedbackState kind="error" title={state.message} retryLabel={copy.retry} onRetry={state.onRetry} />}
    {state.kind === 'ready' && !rows.length && <FeedbackState kind="empty" title={emptyMessage ?? copy.empty} />}
    {state.kind === 'ready' && pagination && <Pagination total={rows.length} {...pagination} />}
  </div>
}
