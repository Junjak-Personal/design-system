import type { ReactNode } from 'react'

type CellValue = string | number
export type DataColumn<Row> = {
  id: string
  heading: string
  align?: 'start' | 'end'
} & (
  | { accessor: (row: Row) => CellValue; render?: (row: Row) => ReactNode; sortable?: boolean }
  | { accessor?: never; render: (row: Row) => ReactNode; sortable?: false }
)

export type TableSort = { column: string; direction: 'ascending' | 'descending' }

export function sortRows<Row>(rows: readonly Row[], columns: readonly DataColumn<Row>[], sort: TableSort | null, locale: string) {
  if (!sort) return rows
  const column = columns.find(candidate => candidate.id === sort.column && candidate.sortable)
  const accessor = column?.accessor
  if (!accessor) return rows
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' })
  const direction = sort.direction === 'ascending' ? 1 : -1
  return rows.map(row => ({ row, value: accessor(row) })).sort((left, right) => {
    const result = typeof left.value === 'number' && typeof right.value === 'number'
      ? left.value - right.value
      : collator.compare(String(left.value), String(right.value))
    return direction * result
  }).map(item => item.row)
}

export function pageRange(total: number, page: number, pageSize: number) {
  const count = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0
  const size = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 1
  const pages = Math.max(1, Math.ceil(count / size))
  const current = Number.isFinite(page) ? Math.max(1, Math.min(Math.floor(page), pages)) : 1
  const start = (current - 1) * size
  return { current, pages, count, size, start, end: Math.min(start + size, count) }
}
