import type { ReactNode } from 'react'
import type { DataColumn as Column } from './table-core'

export type DataColumn<Row> = Column<Row, ReactNode>
export { pageRange, sortRows, type TableSort } from './table-core'
