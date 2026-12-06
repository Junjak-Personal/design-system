import type { VNodeChild } from 'vue'
import type { DataColumn as Column } from '../../../../src/components/data/table-core'

export type DataColumn<Row> = Column<Row, VNodeChild>
export type DataTableState<Row> =
  | { kind: 'loading' }
  | { kind: 'error'; message: string; onRetry: () => void }
  | { kind: 'ready'; rows: readonly Row[] }
export interface PaginationOptions {
  page: number
  pageSize: number
  pageSizes?: readonly number[]
  onChange?: (page: number, size: number) => void
}
